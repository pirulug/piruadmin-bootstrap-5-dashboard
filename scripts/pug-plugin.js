const fs = require("fs");
const path = require("path");
const pug = require("pug");

class PugPagesPlugin {
  constructor(options = {}) {
    this.options = {
      pagesDir: options.pagesDir,
      outputDir: options.outputDir || "",
      assetsDir: options.assetsDir || "assets/",
      pretty: options.pretty ?? true,
      ignorePartials: options.ignorePartials ?? true,
      sharedLocals: options.sharedLocals || {},
      locals: options.locals || {},
      pugOptions: options.pugOptions || {},
    };
  }

  /**
   * Recorre recursivamente el directorio de paginas y registra
   * todos los archivos .pug y subdirectorios para el modo watch.
   */
  collectPages(dir, baseDir = dir, results = { pages: [], dirs: [] }) {
    results.dirs.push(dir);

    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        this.collectPages(fullPath, baseDir, results);
      } else if (entry.isFile() && entry.name.endsWith(".pug")) {
        if (this.options.ignorePartials && entry.name.startsWith("_")) {
          continue;
        }

        const relativePath = path
          .relative(baseDir, fullPath)
          .replace(/\\/g, "/");

        results.pages.push({
          relativePath,
          templatePath: fullPath,
        });
      }
    }

    return results;
  }

  /**
   * Calcula baseUrl relativo segun la profundidad de la pagina (ej. "./", "../", "../../").
   */
  getBaseUrl(relativePath) {
    const depth = relativePath.split("/").length - 1;
    return depth > 0 ? "../".repeat(depth) : "./";
  }

  /**
   * Resuelve el objeto locals (estatico o funcion dinamica).
   */
  resolveLocals(context, resolvedSharedLocals) {
    const { locals } = this.options;
    const baseLocals = {
      ...resolvedSharedLocals,
      baseUrl: context.baseUrl,
      assets: context.assets,
    };

    if (typeof locals === "function") {
      return {
        ...baseLocals,
        ...(locals(context) || {}),
      };
    }

    return {
      ...baseLocals,
      ...locals,
    };
  }

  apply(compiler) {
    const pluginName = "PugPagesPlugin";
    const { Compilation, sources } = compiler.webpack;

    compiler.hooks.thisCompilation.tap(pluginName, (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: pluginName,
          stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
        },
        () => {
          const { pagesDir, outputDir, assetsDir, pretty, pugOptions } =
            this.options;

          if (!pagesDir || !fs.existsSync(pagesDir)) {
            compilation.errors.push(
              new Error(
                `[${pluginName}] Pages directory not found: ${pagesDir}`
              )
            );
            return;
          }

          const resolvedPagesDir = path.resolve(pagesDir);
          const { pages, dirs } = this.collectPages(resolvedPagesDir);

          for (const dir of dirs) {
            compilation.contextDependencies.add(dir);
          }

          const normalizedOutputDir = outputDir
            .replace(/\\/g, "/")
            .replace(/^\/+|\/+$/g, "");
          const normalizedAssetsDir = assetsDir.replace(/^\/+/, "");
          const resolvedSharedLocals =
            typeof this.options.sharedLocals === "function"
              ? this.options.sharedLocals() || {}
              : this.options.sharedLocals || {};

          for (const { relativePath, templatePath } of pages) {
            compilation.fileDependencies.add(templatePath);

            try {
              const compile = pug.compileFile(templatePath, {
                pretty,
                ...pugOptions,
              });

              if (Array.isArray(compile.dependencies)) {
                for (const dep of compile.dependencies) {
                  compilation.fileDependencies.add(path.resolve(dep));
                }
              }

              const baseUrl = this.getBaseUrl(relativePath);
              const assets = baseUrl + normalizedAssetsDir;
              const pageLocals = this.resolveLocals(
                {
                  page: relativePath,
                  relativePath,
                  templatePath,
                  baseUrl,
                  assets,
                },
                resolvedSharedLocals
              );

              const html = compile(pageLocals);
              const htmlName = relativePath.replace(/\.pug$/, ".html");
              const outputPath = normalizedOutputDir
                ? path.posix.join(normalizedOutputDir, htmlName)
                : htmlName;

              const asset = new sources.RawSource(html);
              const assetInfo = { minimized: !pretty };

              if (compilation.getAsset(outputPath)) {
                compilation.updateAsset(outputPath, asset, assetInfo);
              } else {
                compilation.emitAsset(outputPath, asset, assetInfo);
              }
            } catch (error) {
              compilation.errors.push(
                new Error(
                  `[${pluginName}] Error compiling ${relativePath}: ${error.message}`
                )
              );
            }
          }
        }
      );
    });
  }
}

module.exports = PugPagesPlugin;

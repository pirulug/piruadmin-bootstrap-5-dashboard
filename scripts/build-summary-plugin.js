const path = require("path");
const zlib = require("zlib");

const ANSI = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  green: "\x1b[32m",
  cyan: "\x1b[36m",
  yellow: "\x1b[33m",
  magenta: "\x1b[35m",
  red: "\x1b[31m",
};

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(2)} kB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatDuration(ms) {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

function colorizeAsset(filePath) {
  const dir = path.posix.dirname(filePath);
  const base = path.posix.basename(filePath);
  const ext = path.posix.extname(base).toLowerCase();

  let color = ANSI.reset;
  if (ext === ".css") color = ANSI.magenta;
  else if (ext === ".js") color = ANSI.cyan;
  else if (ext === ".html") color = ANSI.green;

  const prefix = dir && dir !== "." ? `${ANSI.dim}${dir}/${ANSI.reset}` : "";
  return `${prefix}${color}${base}${ANSI.reset}`;
}

class BuildSummaryPlugin {
  constructor(options = {}) {
    this.options = {
      outDirLabel: options.outDirLabel || "dist",
      warnSizeKB: options.warnSizeKB || 500,
    };
  }

  apply(compiler) {
    const pluginName = "BuildSummaryPlugin";

    compiler.hooks.done.tap(pluginName, (stats) => {
      if (stats.hasErrors()) return;

      const compilation = stats.compilation;
      const compilerName = compiler.name || "app";
      const duration = stats.endTime - stats.startTime;
      const outDir = this.options.outDirLabel.replace(/\\/g, "/").replace(/\/+$/, "");

      const codeAssets = [];
      const groups = {
        html: { label: `${outDir}/**/*.html`, count: 0, size: 0 },
        fonts: { label: `${outDir}/**/fonts/*`, count: 0, size: 0 },
        images: { label: `${outDir}/**/img/*`, count: 0, size: 0 },
        other: { label: `${outDir}/other assets`, count: 0, size: 0 },
      };

      for (const asset of compilation.getAssets()) {
        const name = asset.name.replace(/\\/g, "/");
        if (name.endsWith(".map")) continue;

        const raw = asset.source.buffer ? asset.source.buffer() : Buffer.from(asset.source.source());
        const size = raw.length;
        const ext = path.posix.extname(name).toLowerCase();

        if (ext === ".js" || ext === ".css") {
          const gzipSize = zlib.gzipSync(raw, { level: 6 }).length;
          codeAssets.push({
            path: `${outDir}/${name}`,
            ext,
            size,
            gzipSize,
          });
        } else if (ext === ".html") {
          groups.html.count += 1;
          groups.html.size += size;
        } else if ([".woff", ".woff2", ".ttf", ".eot"].includes(ext)) {
          groups.fonts.count += 1;
          groups.fonts.size += size;
        } else if ([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".ico"].includes(ext)) {
          groups.images.count += 1;
          groups.images.size += size;
        } else {
          groups.other.count += 1;
          groups.other.size += size;
        }
      }

      // Ordenar: primero CSS, luego JS, alfabeticamente
      codeAssets.sort((a, b) => {
        if (a.ext !== b.ext) return a.ext === ".css" ? -1 : 1;
        return a.path.localeCompare(b.path);
      });

      const summaryRows = Object.values(groups)
        .filter((g) => g.count > 0)
        .map((g) => ({
          plainPath: `${g.label} (${g.count} ${g.count === 1 ? "file" : "files"})`,
          displayPath: `${ANSI.dim}${g.label} (${g.count} ${g.count === 1 ? "file" : "files"})${ANSI.reset}`,
          sizeStr: formatBytes(g.size),
          gzipStr: null,
          isLarge: false,
        }));

      const rows = [
        ...codeAssets.map((a) => ({
          plainPath: a.path,
          displayPath: colorizeAsset(a.path),
          sizeStr: formatBytes(a.size),
          gzipStr: `gzip: ${formatBytes(a.gzipSize)}`,
          isLarge: a.size / 1024 >= this.options.warnSizeKB,
        })),
        ...summaryRows,
      ];

      if (!rows.length) return;

      const maxPathLen = Math.max(...rows.map((r) => r.plainPath.length));
      const maxSizeLen = Math.max(...rows.map((r) => r.sizeStr.length));

      console.log("");
      console.log(
        `${ANSI.green}✓${ANSI.reset} ${ANSI.bold}${compilerName}${ANSI.reset} ${ANSI.dim}built in ${formatDuration(duration)}${ANSI.reset}`
      );

      for (const row of rows) {
        const pathPad = " ".repeat(Math.max(2, maxPathLen - row.plainPath.length + 2));
        const sizePad = " ".repeat(Math.max(0, maxSizeLen - row.sizeStr.length));
        const sizeColored = row.isLarge
          ? `${ANSI.yellow}${ANSI.bold}${row.sizeStr}${ANSI.reset}`
          : `${ANSI.bold}${row.sizeStr}${ANSI.reset}`;
        const gzipPart = row.gzipStr
          ? ` ${ANSI.dim}│ ${row.gzipStr}${ANSI.reset}`
          : "";

        console.log(`  ${row.displayPath}${pathPad}${sizePad}${sizeColored}${gzipPart}`);
      }
    });
  }
}

module.exports = BuildSummaryPlugin;

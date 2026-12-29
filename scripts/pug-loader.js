const path = require("path");
const pug = require("pug");

module.exports = function pugLoader(source) {
  if (typeof this.cacheable === "function") {
    this.cacheable();
  }

  const options = typeof this.getOptions === "function" ? this.getOptions() : {};
  const templateName = options.name || "template";
  const globals = Array.from(new Set(["require", ...(options.globals || [])]));

  const compileOptions = {
    filename: this.resourcePath,
    doctype: options.doctype || "html",
    pretty: options.pretty ?? false,
    self: options.self ?? false,
    compileDebug: options.compileDebug ?? this.mode === "development",
    globals,
    name: templateName,
    inlineRuntimeFunctions: options.inlineRuntimeFunctions ?? true,
  };

  if (options.basedir || options.root) {
    compileOptions.basedir = options.basedir || options.root;
  }
  if (options.filters) {
    compileOptions.filters = options.filters;
  }
  if (options.plugins) {
    compileOptions.plugins = options.plugins;
  }

  try {
    const { body, dependencies } = pug.compileClientWithDependenciesTracked(
      source,
      compileOptions
    );

    if (Array.isArray(dependencies)) {
      for (const dep of dependencies) {
        this.addDependency(path.resolve(dep));
      }
    }

    return `${body}\nmodule.exports = ${templateName};`;
  } catch (error) {
    this.callback(
      new Error(`[pug-loader] Error compiling ${this.resourcePath}: ${error.message}`)
    );
  }
};

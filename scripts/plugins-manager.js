const { rspack } = require("@rspack/core");
const Path = require("path");
const DeleteEmptyFilesPlugin = require("pirulug-delete-empty-files-webpack-plugin");
const BuildSummaryPlugin = require("./build-summary-plugin");
const pkg = require("../package.json");

const defaultRepoUrl = (
  typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url || ""
)
  .replace(/^git\+/, "")
  .replace(/\.git$/, "");

const defaultBanner = [
  `PiruAdmin — Bootstrap 5 Dashboard v${pkg.version} (${pkg.homepage})`,
  `Copyright 2024-${new Date().getFullYear()} ${pkg.author}`,
  `Licensed under ${pkg.license} (${defaultRepoUrl ? `${defaultRepoUrl}/blob/master/LICENSE` : pkg.license})`,
].join("\n");

class PluginsManager {
  static PLUGINS = [
    { name: "bootstrapicons", entry: "./bootstrapicons/bootstrapicons.js" },
    { name: "feathericons", entry: "./feathericons/feathericons.js" },
    { name: "fontawesome", entry: "./fontawesome/fontawesome.js" },
    { name: "toastifyjs", entry: "./toastifyjs/toastifyjs.js" },
    { name: "liteyoutube", entry: "./liteyoutube/liteyoutube.js" },
    { name: "tagify", entry: "./tagify/tagify.js" },
    { name: "chartjs", entry: "./chartjs/chartjs.js" },
    { name: "flatpickr", entry: "./flatpickr/flatpickr.js" },
    { name: "sweetalert2", entry: "./sweetalert2/sweetalert2.js" },
    { name: "vectormaps", entry: "./vectormaps/vectormaps.js" },
    { name: "prismjs", entry: "./prismjs/prismjs.js" },
    { name: "flagicons", entry: "./flagicons/flagicons.js" },
    { name: "simplemde", entry: "./simplemde/simplemde.js" },
    { name: "custom", entry: "./custom/custon.js" },
    { name: "wysi", entry: ["./wysi/wysi.js", "./wysi/wysi.css"] },
    { name: "fullcalendar", entry: "./fullcalendar/fullcalendar.js" },
    { name: "sortablejs", entry: "./sortablejs/sortablejs.js" },
    { name: "glightbox", entry: "./glightbox/glightbox.js" },
    { name: "imask", entry: "./imask/imask.js" },
    { name: "apexcharts", entry: "./apexcharts/apexcharts.js" },
    { name: "swiper", entry: "./swiper/swiper.js" },
    { name: "choicesjs", entry: "./choicesjs/choicesjs.js" },
  ];

  /**
   * Determina si se deben compilar los plugins
   */
  static shouldBuildPlugins(env = {}, argv = {}) {
    const isProduction =
      process.env.NODE_ENV === "production" || argv.mode === "production";

    const hasPluginsFlag =
      Boolean(env && env.plugins) ||
      process.argv.includes("--plugins") ||
      process.argv.some(
        (arg) =>
          typeof arg === "string" &&
          (arg === "--plugins" ||
            arg.startsWith("--plugins=") ||
            arg === "plugins")
      ) ||
      Boolean(process.env.npm_config_plugins) ||
      process.env.PLUGINS === "true";

    return isProduction || hasPluginsFlag;
  }

  /**
   * Crea una configuracion de Rspack totalmente aislada para un plugin individual
   */
  static createSinglePluginConfig(plugin, env = {}, argv = {}, banner = defaultBanner) {
    const isProduction =
      process.env.NODE_ENV === "production" || argv.mode === "production";
    const devBuild = !isProduction;
    const rootDir = process.cwd();
    const pluginDist = Path.resolve(
      rootDir,
      `dist/assets/plugins/${plugin.name}`
    );

    return {
      name: `plugin-${plugin.name}`,
      context: Path.resolve(rootDir, "src/plugins"),
      entry: {
        [plugin.name]: plugin.entry,
      },
      mode: isProduction ? "production" : "development",
      devtool: devBuild ? "eval-cheap-module-source-map" : false,
      output: {
        path: pluginDist,
        filename: "[name].js",
        chunkFilename: "[name].js",
        globalObject: "this",
        clean: false,
      },
      performance: { hints: false },
      optimization: {
        minimizer: [
          new rspack.SwcJsMinimizerRspackPlugin({
            extractComments: false,
            minimizerOptions: {
              format: {
                comments: false,
              },
            },
          }),
          new rspack.LightningCssMinimizerRspackPlugin({
            minimizerOptions: {
              errorRecovery: true,
            },
          }),
        ],
        runtimeChunk: false,
      },
      plugins: [
        new rspack.CssExtractRspackPlugin({
          filename: "[name].css",
          chunkFilename: "[name].css",
        }),
        !devBuild && new DeleteEmptyFilesPlugin(rootDir, `dist/assets/plugins/${plugin.name}`),
        banner &&
        new rspack.BannerPlugin({
          banner: banner,
          raw: false,
          entryOnly: false,
          test: /\.(css|js)$/i,
          stage: rspack.Compilation.PROCESS_ASSETS_STAGE_REPORT,
        }),
        new BuildSummaryPlugin({
          outDirLabel: `dist/assets/plugins/${plugin.name}`,
        }),
      ].filter(Boolean),
      module: {
        rules: [
          // SWC Loader (reemplaza babel-loader)
          {
            test: /\.js$/,
            exclude: /(node_modules)/,
            loader: "builtin:swc-loader",
            options: {
              env: {
                targets: ["last 2 versions", "> 0.5%", "not dead", "not ie 11"],
              },
            },
          },
          // CSS y SASS Loader
          {
            test: /\.(sa|sc|c)ss$/,
            type: "javascript/auto",
            use: [
              rspack.CssExtractRspackPlugin.loader,
              "css-loader",
              "postcss-loader",
              {
                loader: "sass-loader",
                options: {
                  sassOptions: {
                    quietDeps: true,
                    loadPaths: [Path.resolve(rootDir, "node_modules")],
                  },
                },
              },
            ],
          },
          // Fuentes locales al plugin (ej. ./fonts/ o ./webfonts/)
          {
            test: /\.(woff(2)?|ttf|eot)(\?v=\d+\.\d+\.\d+)?$/,
            type: "asset/resource",
            generator: {
              filename: (pathData) => {
                const resource = (
                  pathData?.module?.resource ||
                  pathData?.filename ||
                  ""
                ).replace(/\\/g, "/");

                if (
                  resource.includes("@fortawesome") ||
                  resource.includes("fontawesome")
                ) {
                  return "webfonts/[name][ext]";
                }

                return "fonts/[name][ext]";
              },
            },
          },
          // Imagenes y SVGs locales al plugin (ej. ./flags/ o ./img/)
          {
            test: /\.(png|jpg|jpeg|gif|webp|svg)(\?v=\d+\.\d+\.\d+)?$/,
            type: "asset/resource",
            generator: {
              filename: (pathData) => {
                const resource = (
                  pathData?.module?.resource ||
                  pathData?.filename ||
                  ""
                ).replace(/\\/g, "/");

                if (resource.includes("flag-icons")) {
                  const flagMatch = resource.match(
                    /flag-icons\/(flags\/(?:4x3|1x1)\/[^/]+)$/
                  );
                  if (flagMatch) {
                    return flagMatch[1];
                  }
                  return "flags/[name][ext]";
                }

                return "img/[name][ext]";
              },
            },
          },
        ],
      },
      ignoreWarnings: [
        (warning) =>
          /is deprecated/.test(warning.message) ||
          /deprecated/.test(warning.message) ||
          /Global built-in functions are deprecated/.test(warning.message) ||
          /Sass @import rules are deprecated/.test(warning.message) ||
          /deprecation warnings omitted/.test(warning.message),
      ],
      resolve: {
        extensions: [".js", ".scss"],
        modules: ["node_modules"],
        alias: {
          request$: "xhr",
        },
      },
      cache: true,
      stats: "errors-warnings",
    };
  }

  /**
   * Genera el arreglo de configuraciones independientes para todos los plugins
   */
  static createConfigs(env = {}, argv = {}, banner = defaultBanner) {
    return PluginsManager.PLUGINS.map((plugin) =>
      PluginsManager.createSinglePluginConfig(plugin, env, argv, banner)
    );
  }
}

module.exports = PluginsManager;

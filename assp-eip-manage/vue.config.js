const MonacoWebpackPlugin = require("monaco-editor-webpack-plugin");
module.exports = {
  publicPath: "/",
  runtimeCompiler: true,
  devServer: {
    host: "abc.oppein.com",
    port: 8080,
    disableHostCheck: true,
    https: false //true
  },
  productionSourceMap: false,
  chainWebpack(config) {
    config.plugins.delete("prefetch");
    config.plugin("monaco").use(new MonacoWebpackPlugin());
  }
};

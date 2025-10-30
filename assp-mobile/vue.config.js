const path = require("path");
function resolve(dir) {
  return path.join(__dirname, dir);
}
module.exports = {
  baseUrl: "/",
  runtimeCompiler: true,
  devServer: {
    host: "abc.oppein.com",
    disableHostCheck: true,
    https: true //true
  },
  configureWebpack: {
    module: {
      rules: [
        {
          test: /\.mjs$/,
          include: /node_modules/,
          type: "javascript/auto"
        }
      ]
    }
  },
  chainWebpack: config => {
    config.plugins.delete("prefetch");
    config.resolve.alias.set(
      "Vue",
      path.resolve(__dirname, "./node_modules/vue")
    );
    config.resolve.alias.set(
      "Vuex",
      path.resolve(__dirname, "./node_modules/vuex")
    );
    config.resolve.alias.set(
      "ali-oss",
      path.resolve(__dirname, "./node_modules/ali-oss")
    );
    config.module
      .rule("svg")
      .exclude.add(resolve("src/icons"))
      .end();
    config.module
      .rule("icons")
      .test(/\.svg$/)
      .include.add(resolve("src/icons"))
      .end()
      .use("svg-sprite-loader")
      .loader("svg-sprite-loader")
      .options({
        symbolId: "icon-[name]"
      })
      .end();
  },
  productionSourceMap: false
};

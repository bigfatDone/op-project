const dev = process.env.NODE_ENV !== "production";
const path = require("path");
module.exports = {
  baseUrl: "/",
  runtimeCompiler: true,
  devServer: {
    disableHostCheck: true,
    https: true,
    host: "abc.oppein.com",
    port: 8080
  },
  productionSourceMap: false,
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
    if (!dev) {
      config.entry("index").add("babel-polyfill");
    }
    config.resolve.alias.set(
      "vue",
      path.resolve(__dirname, "./node_modules/vue")
    );
    config.resolve.alias.set(
      "Vuex",
      path.resolve(__dirname, "./node_modules/vuex")
    );
    config.resolve.alias.set(
      "vue-demi",
      path.resolve(__dirname, "./node_modules/vue-demi")
    );
    config.resolve.alias.set(
      "hotent-ui",
      path.resolve(__dirname, "./node_modules/@third-part/hotent-ui")
    );
  },
  transpileDependencies: dev ? [] : ["@third-part/hotent-ui"]
};

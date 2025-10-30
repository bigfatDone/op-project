const { defineConfig } = require('@vue/cli-service');
const path = require('path');
const webpack = require('webpack');
const TerserPlugin = require("terser-webpack-plugin");
const CompressionPlugin = require("compression-webpack-plugin");

function resolve(dir) {
  return path.join(__dirname, dir);
}
const args = process.argv.slice(2);
const lastArgs = args[args.length-1];

module.exports = defineConfig({
  publicPath: lastArgs==='component'? './':'/',
  transpileDependencies: true,
  lintOnSave: process.env.NODE_ENV !== 'production',
  runtimeCompiler: true,
  productionSourceMap: false,
  devServer: {
    hot: true,
    liveReload: true,
    port: 3000,
    // host: "flowuat.oppein.com", // TODO 为本地调试企业微信授权配置
    // historyApiFallback: true
  },
  chainWebpack: config => {
    config.cache(true)
    config.resolve.alias.set('@',  resolve('src'))
    if (process.env.NODE_ENV === 'production') {
      config.set('externals', {
        'vue-demi': 'vue-demi',
        "@vue/composition-api": '@vue/composition-api'
      })
      config.optimization.splitChunks({
        chunks: 'async',
        minSize: 20000,
        minRemainingSize: 0,
        minChunks: 1,
        maxAsyncRequests: 30,
        maxInitialRequests: 30,
        enforceSizeThreshold: 50000,
        cacheGroups: {
          defaultVendors: {
            test: /[\\/]node_modules[\\/]/,
            priority: -10,
            reuseExistingChunk: true,
          },
          default: {
            minChunks: 2,
            priority: -20,
            reuseExistingChunk: true,
          },
        },
      })
      config.rules = [
        {
          test: /\.js$/,
          include: path.resolve(__dirname, 'src'),
          loader: 'babel-loader',
        },
      ]
    }
  },
  configureWebpack: config => {
    if (process.env.NODE_ENV === 'production') {
      config.mode = "production"
      config.optimization.minimizer = [
        new TerserPlugin()
      ]
      config.plugins.push(
        new CompressionPlugin({
          algorithm: "gzip", // 使用gzip压缩
          test: /\.js$|\.html$|\.css$/, // 匹配文件名
          // filename: "[path].gz", // 压缩后的文件名(保持原文件名，后缀加.gz)
          minRatio: 1, // 压缩率小于1才会压缩
          threshold: 10240, // 对超过10k的数据压缩
          deleteOriginalAssets: false // 是否删除未压缩的源文件，谨慎设置，如果希望提供非gzip的资源，可不设置或者设置为false（比如删除打包后的gz后还可以加载到原始资源文件）
        })
      );
    } else {
      // 为开发环境修改配置...
      config.plugins.push(
        new webpack.ProvidePlugin({
          // process: 'process/browser',
          Buffer: ['buffer', 'Buffer']
        })
      )
    }
  },
  css: {
    sourceMap: false,
    // extract: false,
    loaderOptions: {
      sass: {
        implementation: require('sass'),
        additionalData: '@import "./src/theme/variables.scss";',
      },
    },
  },
});

/*
 * @Description:
 * @Author: 邹应洋
 * @Email: zouyingyang@qq.com
 * @Date: 2022-07-06 10:01:03
 * @LastEditTime: 2025-07-16 16:31:25
 * @LastEditors: Please set LastEditors
 */

const GeneratePages = require('./plugin/op-pages-plugin')
const OptimizeCSSPlugin = require('optimize-css-assets-webpack-plugin')
const CompressionWebpackPlugin = require('compression-webpack-plugin') // gzip压缩
const TerserPlugin = require('terser-webpack-plugin')
const webpack = require('webpack')
const chalk = require('chalk')
const path = require('path')
const resolve = (dir) => path.join(__dirname, dir)
const IS_BUILD = ['production'].includes(process.env.NODE_ENV)

const UNI_PLATFORM = process.env.UNI_PLATFORM

console.info(chalk.green(`当前平台: ${UNI_PLATFORM}`))
console.info(chalk.green(`当前环境: ${process.env.VUE_APP_NODE_ENV_TYPE}`))
console.info(chalk.green(`是否打包: ${IS_BUILD}`))

const webpackConfig = {
  transpileDependencies: ['@dcloudio/uni-ui', '@oppein/market-uview-ui'],
  filenameHashing: true,
  lintOnSave: false,
  css: {
    requireModuleExtension: true,
    extract: true,
    sourceMap: false,
    loaderOptions: {}
  },
  productionSourceMap: true,
  devServer: {
    headers: {
      'Access-Control-Allow-Origin': '*'
    },
    compress: true,
    port: 8080,
    disableHostCheck: true,
    hot: true,
    open: true,
    https: true
  },
  parallel: require('os').cpus().length > 1,

  chainWebpack: (config) => {
    // 修复HMR
    config.resolve.symlinks(true)
    // 添加别名
    config.resolve.alias.set('@', resolve('src')).set('components', resolve('src/components'))
  },

  // 配置
  configureWebpack: {
    plugins: [
      new GeneratePages({
        // 提供给微信的配置文件
        // 手动维护
        pagesjson: './src/pages.json',
        // 配置文件
        // 自动生成
        output: './src/libs/pages.js'
      }),
      new webpack.DefinePlugin({
        ENV: '"' + process.env.NODE_ENV + '"'
      })
    ]
  }
}

// h5 gzip处理
if (IS_BUILD && UNI_PLATFORM === 'h5') {
  webpackConfig.configureWebpack.plugins.push(
    new CompressionWebpackPlugin({
      filename: '[path].gz[query]',
      algorithm: 'gzip',
      test: new RegExp('\\.(' + ['html', 'js', 'css'].join('|') + ')$'),
      threshold: 10240, // 只有大小大于该值的资源会被处理 10240
      minRatio: 0.8, // 只有压缩率小于这个值的资源才会被处理
      deleteOriginalAssets: false // 删除原文件
    })
  )
}

if (IS_BUILD) {
  webpackConfig.configureWebpack.optimization = {
    // runtimeChunk: {
    //   name: 'common/runtime'
    // },
    minimize: true,
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        cache: true,
        parallel: true,
        sourceMap: false
      }),
      new OptimizeCSSPlugin({
        cssProcessor: require('cssnano'),
        cssProcessorOptions: { safe: true, map: { inline: false } }
      })
    ],
    splitChunks: {
      name: 'vendor',
      chunks: 'all',
      minChunks: 1,
      cacheGroups: {}
    }
  }

  // 代码压缩
  webpackConfig.configureWebpack.plugins.push(
    new TerserPlugin({
      extractComments: false,
      terserOptions: {
        ecma: true,
        warnings: false,
        parse: {},
        compress: {
          drop_console: false,
          drop_debugger: true,
          pure_funcs: ['console.log'] // IS_BUILD ? ['console.log'] : [] // 移除console
        }
      }
    })
  )
}

module.exports = webpackConfig

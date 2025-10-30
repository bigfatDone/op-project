const path = require('path')
const MonacoWebpackPlugin = require('monaco-editor-webpack-plugin')
function resolve(dir) {
  return path.join(__dirname, dir)
}
module.exports = {
  publicPath: '/',
  devServer: {
    disableHostCheck: true,
    https: false,
    port: 3000,
    // host: 'pumatest.oppein.com',
  },
  runtimeCompiler: true,
  css: {
    sourceMap: false,
    loaderOptions: {
      sass: {
        implementation: require('sass'),
        additionalData: `@import "@/styles/variables.scss";`,
      },
    },
  },
  configureWebpack: {
    // provide the app's title in webpack's name field, so that
    // it can be accessed in index.html to inject the correct title.
    resolve: {
      alias: {
        '@/': resolve('src/'),
        pkg: resolve('packages'),
        '@FlowAPi': resolve('src/api/flow'),
        Vue: resolve('./node_modules/vue'),
        Vuex: resolve('./node_modules/vuex'),
        'core-js/library/fn': resolve('./node_modules/core-js/features'),
      },
    },
    plugins: [
      new MonacoWebpackPlugin({
        languages: ['javascript', 'typescript', 'sql', 'java', 'html', 'css', 'json', 'freemarker2'],
      }),
    ],
  },
  parallel: require('os').cpus().length > 1,
  productionSourceMap: false,
  chainWebpack(config) {
    config.cache(true)
    config.plugin('preload').tap(() => [
      {
        rel: 'preload',
        // to ignore runtime.js
        // https://github.com/vuejs/vue-cli/blob/dev/packages/@vue/cli-service/lib/config/app.js#L171
        fileBlacklist: [/\.map$/, /hot-update\.js$/, /runtime\..*\.js$/],
        include: 'initial',
      },
    ])
    // when there are many pages, it will cause too many meaningless requests
    config.plugins.delete('prefetch')
    // set svg-sprite-loader
    config.module.rule('svg').exclude.add(resolve('src/icons')).end()
    config.module
      .rule('raw')
      .test(/\.[ts,js]$/)
      .use('raw-loader')
      .loader('raw-loader')
    config.module
      .rule('icons')
      .test(/\.svg$/)
      .include.add(resolve('src/icons'))
      .end()
      .use('svg-sprite-loader')
      .loader('svg-sprite-loader')
      .options({
        symbolId: 'icon-[name]',
      })
      .end()
    config.when(process.env.NODE_ENV !== 'development', (config) => {
      config.optimization.minimizer('terser').tap((args) => {
        args[0].terserOptions.compress.warnings = false
        args[0].terserOptions.compress.drop_console = true
        args[0].terserOptions.compress.pure_funcs = ['console.*']
        return args
      })
      config
        .plugin('ScriptExtHtmlWebpackPlugin')
        .after('html')
        .use('script-ext-html-webpack-plugin', [
          {
            // `runtime` must same as runtimeChunk name. default is `runtime`
            inline: /runtime\..*\.js$/,
          },
        ])
        .end()
      config.optimization.splitChunks({
        chunks: 'all',
        cacheGroups: {
          libs: {
            name: 'chunk-libs',
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            chunks: 'initial', // only package third parties that are initially dependent
            enforce: true,
          },
          elementUI: {
            name: 'chunk-elementUI', // split elementUI into a single package
            priority: 20, // the weight needs to be larger than libs and app or it will be packaged into libs or app
            test: /[\\/]node_modules[\\/]_?element-ui(.*)/, // in order to adapt to cnpm
            enforce: true,
          },
          hotentUI: {
            name: 'chunk-hotentUI',
            priority: 20,
            test: /[\\/]node_modules[\\/]_?@third-part\/hotent-ui(.*)/, // in order to adapt to cnpm
          },
          WangEditor: {
            name: 'chunk-wangEditor',
            priority: 20,
            test: /[\\/]node_modules[\\/]_?@wangeditor[\\/]/,
          },
          commons: {
            name: 'chunk-commons',
            test: resolve('src/components/common'), // can customize your rules
            minChunks: 3, //  minimum common number
            priority: 5,
            reuseExistingChunk: true,
          },
        },
      })
      // https:// webpack.js.org/configuration/optimization/#optimizationruntimechunk
      config.optimization.runtimeChunk('single')
    })
  },
}

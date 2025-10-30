const path = require('path')
module.exports = {
  outputDir: 'lib',
  runtimeCompiler: true,
  devServer: {
    disableHostCheck: true,
    host: 'abc.oppein.com',
    port: 8080,
  },
  productionSourceMap: false,
  css: {
    loaderOptions: {
      sass: {
        implementation: require('sass'),
        additionalData: `@import "@/styles/variables.scss";`,
      },
    },
  },
  configureWebpack: {
    resolve: {
      symlinks: true,
    },
  },
  chainWebpack: config => {
    config.resolve.alias.set('vue', path.resolve(__dirname, '../../node_modules/vue'))
    config.when(process.env.NODE_ENV === 'production', config => {
      config.set('externals', {
        '@vue/composition-api': '@vue/composition-api',
        'vue-demi': 'vue-demi',
      })
    })
  },
}

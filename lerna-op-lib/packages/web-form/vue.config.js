const path = require('path')
module.exports = {
  outputDir: 'lib',
  runtimeCompiler: true,
  devServer: {
    disableHostCheck: true,
    https: true,
    host: 'abc.oppein.com',
  },
  productionSourceMap: false,
  css: {
    loaderOptions: {
      sass: {
        implementation: require('sass'),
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
      })
    })
  },
}

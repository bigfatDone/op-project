const path = require('path');
function resolve(dir) {
  return path.join(__dirname, dir);
}

module.exports = {
  productionSourceMap: false,
  runtimeCompiler: true,
  filenameHashing: true,
  devServer: {
    hot: true,
    liveReload: true,
  },
  chainWebpack: config => {
    config.resolve.alias.set('@', resolve('package')).set('@', resolve('src'));
  },
  configureWebpack: {
    output: {
      libraryExport: 'default'
    }
  },
  css: {
    sourceMap: false,
    loaderOptions: {
      sass: {
        prependData: `@import "./src/assets/styles/variables.scss";`
      }
    }
  }
};

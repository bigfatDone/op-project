import { defineConfig, UserConfigExport } from 'vite'
import baseConfig from '../../config/base.vite.config'
import deepMerge from 'deepmerge'
import { createVuePlugin } from 'vite-plugin-vue2'
const config: UserConfigExport = deepMerge<UserConfigExport>(
  baseConfig(__dirname, 'OpUtils', { 'vue-demi': 'vue-demi', 'axios-interceptor': 'axios-interceptor', 'lodash-es': 'lodash-es' }),
  {
    plugins: [
      createVuePlugin({
        jsx: true,
        jsxOptions: {
          compositionAPI: true
          // vModel: true,
          // injectH: true,
          // functional: true,
          // vOn:true
        }
      })
    ]
  }
)
module.exports = defineConfig(config)

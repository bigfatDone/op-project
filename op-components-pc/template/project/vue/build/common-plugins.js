import { createVuePlugin } from 'vite-plugin-vue2'
import svgSpritePlugin from 'vite-plugin-svg-sprite-component'
import usePluginImport from 'vite-plugin-importer'

export default [
  createVuePlugin({
    jsx: true
  }),
  svgSpritePlugin({
    symbolId: (name) => 'icon-' + name
  }),
  usePluginImport({
    libraryName: 'vant',
    libraryDirectory: 'es',
    style: (name) => `${name}/style/less`
  }),
  usePluginImport({
    libraryName: 'element-ui',
    customStyleName: (name) => {
      return `element-ui/lib/theme-chalk/${name}.css`
    }
  })
]

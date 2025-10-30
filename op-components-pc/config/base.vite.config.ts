import path from 'path'
import dts from 'vite-plugin-dts'
import { defineConfig } from 'vite'
import { visualizer } from 'rollup-plugin-visualizer'

function handleOutputGlobals(config?: any) {
  const _base = {
    '@vue/composition-api': 'vueCompositionApi',
    vue: 'Vue',
    'element-ui': 'ElementUi',
    '@emotion/css': 'emotionCss',
    axios: 'axios'
  }
  if (!config) {
    return {
      external: [],
      globals: {}
    }
  }
  const _config = Object.assign(_base, config)
  return {
    external: Object.keys(_config),
    globals: config
  }
}
// TODO: 要增加extenalConfig的定义
export default function baseViteConfig(dirname: string, name: string, outputGlobals?: any) {
  const { external, globals } = handleOutputGlobals(outputGlobals)
  return defineConfig({
    build: {
      lib: {
        entry: path.resolve(dirname, 'src/index.ts'),
        name: name,
        formats: ['es', 'umd'],
        fileName: 'index'
      },
      rollupOptions: {
        // 确保外部化处理那些你不想打包进库的依赖
        external,
        output: {
          globals
        }
      }
    },
    resolve: {
      alias: {
        '@src': path.resolve(dirname, 'src')
      }
    },
    optimizeDeps: {
      include: ['element-ui', 'vant']
    },
    plugins: [
      dts({
        outputDir: './dist/types',
        tsConfigFilePath: './tsconfig.json',
        insertTypesEntry: true
      }),
      visualizer({})
    ]
  })
}

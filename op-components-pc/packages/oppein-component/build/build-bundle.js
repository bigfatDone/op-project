import { resolve } from './utils'
import { alias, css } from './baseConfig'
import commonPlugins from './common-plugins'
import { external, globals } from './external'
import { visualizer } from 'rollup-plugin-visualizer'
export default async function buildBundel() {
  /**
   * @type {import('vite').UserConfig}
   */
  const config = {
    resolve: {
      alias
    },
    css,
    build: {
      lib: {
        entry: resolve('../src/components/index.js'),
        name: 'oppein-component',
        fileName: (format) => `oppein-component.${format}.js`
      },
      rollupOptions: {
        external: external,
        output: {
          globals: globals,
          dir: resolve('../dist'),
          exports: 'named',
          assetFileNames: (assetInfo) => {
            if (assetInfo.name === 'style.css') {
              return 'oppein-component.css'
            }
            return assetInfo.name
          }
        }
      }
    },
    esbuild: {
      pure: ['console.log', 'console.info', 'console.error', 'console.warn']
    },
    plugins: [
      ...commonPlugins,
      visualizer({
        open: true,
        brotliSize: true
      })
    ]
  }
  return config
}

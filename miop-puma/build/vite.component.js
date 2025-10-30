import { defineConfig } from 'vite'
import path from 'path'
import alias from '@rollup/plugin-alias'
import { createVuePlugin } from 'vite-plugin-vue2'
import { visualizer } from 'rollup-plugin-visualizer'

// https://vitejs.dev/config/
export default defineConfig(async ({ command, mode }) => {
  if (command === 'serve') {
    return {
      plugins: [createVuePlugin()],
    }
  } else {
    return {
      build: {
        lib: {
          entry: path.resolve(__dirname, '../packages/index.js'),
          name: 'puma-component',
          fileName: (format) => `puma-component.${format}.js`,
        },
        rollupOptions: {
          external: ['vue', 'element-ui', 'axios', 'qs', 'dayjs', 'path-to-regexp'],
          output: {
            globals: {
              vue: 'Vue',
              axios: 'axios',
              qs: 'qs',
              'element-ui': 'ElementUi',
              dayjs: 'dayjs',
              'path-to-regexp': 'path-to-regexp',
              pako: 'pako',
            },
            dir: path.resolve(__dirname, '../lib'),
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '../src'),
        },
        extensions: ['.vue', '.js'],
      },
      plugins: [
        alias(),
        createVuePlugin({
          jsx: true,
        }),
        visualizer({
          open: true,
          brotliSize: true,
        }),
      ],
    }
  }
})

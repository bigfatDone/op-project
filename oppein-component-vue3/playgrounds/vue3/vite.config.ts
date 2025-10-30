import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import UnoCss from 'unocss/vite'

import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import VueDevTool from 'vite-plugin-vue-devtools'

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: 'abc.oppein.com',
    port: 8080,
  },
  resolve: {
    alias: [
      {
        find: /^@oppein\/vue-component-plus$/,
        replacement: resolve(__dirname, '../../packages/vue-component-plus/index.ts'),
      },
      {
        find: /^@oppein-component-plus\/hooks$/,
        replacement: resolve(__dirname, '../../packages/hooks/index.ts'),
      },
      {
        find: /^@oppein-component-plus\/services$/,
        replacement: resolve(__dirname, '../../packages/services/index.ts'),
      },
      {
        find: /^@oppein-component-plus\/utils$/,
        replacement: resolve(__dirname, '../../packages/utils/index.ts'),
      },
      {
        find: /^@oppein-component-plus\/components$/,
        replacement: resolve(__dirname, '../../packages/components/index.ts'),
      },
      {
        find: /^@\/$/,
        replacement: resolve(__dirname, './src/'),
      },
    ],
  },
  plugins: [
    vue(),
    vueJsx(),
    UnoCss(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
    }),
    Components(
      { resolvers: [ElementPlusResolver()] },
    ),
    VueDevTool(),
  ],
})

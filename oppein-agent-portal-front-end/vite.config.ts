import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import WindiCSS from 'vite-plugin-windicss'

import Components from 'unplugin-vue-components/vite'
import createSvgSpritePlugin from 'vite-plugin-svg-sprite'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/intelligent/',
  assetsInclude: ['./public/image/*'],
  server: {
    host: 'abc.oppein.com',
    port: 8080,
  },
  resolve: {
    alias: [{ find: '@', replacement: '/src' }],
  },
  esbuild: {
    pure: ['console.log', 'console.info'],
    drop: ['debugger'],
  },
  build: {
    rollupOptions: {
      // external: ['element-plus', '@oppein-lib/op-upload'], // 根据之前的对话，这行可能已经被注释或删除，保留注释状态
      output: {
        manualChunks(id: string) {
          // 将 ali-oss 单独打包
          if (id.indexOf('node_modules/ali-oss') !== -1) {
            return 'ali-oss'
          }
          // 将 @oppein-lib/op-upload 单独打包
          else if (id.indexOf('node_modules/@oppein-lib/op-upload') !== -1) {
            return 'oppein-lib-op-upload'
          }
          // 将 @oppein-component-plus 相关包打包在一起
          else if (id.indexOf('node_modules/@oppein-component-plus/hooks') !== -1) {
            return 'oppein-component-plus-hooks'
          } else if (id.indexOf('node_modules/@oppein-component-plus/utils') !== -1) {
            return 'oppein-component-plus-utils'
          } else if (id.indexOf('node_modules/@oppein-component-plus/services') !== -1) {
            return 'oppein-component-plus-services'
          }
        },
      },
    },
  },
  plugins: [
    vue(),
    WindiCSS(),
    vueJsx(),
    Components({
      dirs: ['src/components/common'],
    }),
    createSvgSpritePlugin({
      symbolId: 'icon-[name]',
    }),
  ],
})

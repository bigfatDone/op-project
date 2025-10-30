import { readdirSync, renameSync, unlinkSync } from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import dts from 'vite-plugin-dts'
import vueJsx from '@vitejs/plugin-vue-jsx'
import UnoCss from 'unocss/vite'
import { COMPONENTS_LIST_PATH, COMPONENTS_PATH, resolvePath } from './path'

export default defineConfig({
  build: {
    lib: {
      entry: resolvePath(COMPONENTS_PATH, 'index.ts'),
      name: 'OppeinComponentPlus',
      formats: ['es', 'cjs', 'umd'],
      fileName: (format) => {
        if (format === 'es')
          return 'oppein-component-plus.mjs'
        if (format === 'cjs')
          return 'oppein-component-plus.cjs'
        if (format === 'umd')
          return 'oppein-component-plus.umd.js'
        return `oppein-component-plus.${format}.js`
      },
    },
    rollupOptions: {
      external: ['vue', 'element-plus', 'axios', 'dayjs', 'qs', '@oppein-component-plus/hooks', '@oppein-component-plus/services', '@oppein-component-plus/utils', '@oppein-lib/op-upload'],
      output: {
        dir: resolvePath(COMPONENTS_PATH, 'dist'),
        globals: {
          'vue': 'Vue',
          'element-plus': 'ElementPlus',
          'axios': 'axios',
          'dayjs': 'dayjs',
          'qs': 'qs',
          '@oppein-component-plus/hooks': 'OppeinComponentPlusHooks',
          '@oppein-component-plus/services': 'OppeinComponentPlusServices',
          '@oppein-component-plus/utils': 'OppeinComponentPlusUtils',
          '@oppein-lib/op-upload': 'OppeinLibOpUpload',
        },
      },
    },
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx', '.json'],
    alias: [
      {
        find: /^@oppein-component-plus\/components$/,
        replacement: resolvePath(COMPONENTS_LIST_PATH),
      },
    ],
  },

  plugins: [
    vue(),
    vueJsx(),
    UnoCss(),
    dts({
      outDir: resolvePath(COMPONENTS_PATH, 'dist/types'),
      tsconfigPath: resolvePath('../tsconfig.component.json'),
      rollupTypes: true,
      afterBuild: () => {
        const typesDir = resolvePath(COMPONENTS_PATH, 'dist/types')
        const files = readdirSync(typesDir)
        const dtsFile = files.find(file => file.endsWith('.d.ts'))
        // FIXME: 不知道为什么会生成一个多余的d.mts文件
        const errorMtsFile = files.find(file => file.endsWith('.d.mts'))
        if (dtsFile) {
          renameSync(path.join(typesDir, dtsFile), path.join(typesDir, 'types.d.ts'))
        }
        if (errorMtsFile) {
          // 删除错误的文件
          unlinkSync(path.join(typesDir, errorMtsFile))
        }
      },
    }),
  ],
})

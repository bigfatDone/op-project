import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
// import copy from 'rollup-plugin-copy';
import commonjs from '@rollup/plugin-commonjs'
// https://vitejs.dev/config/

// console.log(process.env)
export default defineConfig({
  plugins: [
    commonjs(),
    uni(),
    // copy({
    //   copyOnce: process.env.NODE_ENV !== 'production', // 开发环境只复制一次
    //   targets: [
    //     {
    //       src: `src/susceptor/${process.env.UNI_PLATFORM}`,
    //       dest: `dist/${process.env.NODE_ENV === 'production' ? 'build' : 'dev'}`,
    //     },
    //   ],
    // }),
  ],
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        // drop_console: false,
        drop_console: process.env.NODE_ENV === 'production',
      },
    },
  },
})

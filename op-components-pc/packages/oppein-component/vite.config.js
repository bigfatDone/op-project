import { defineConfig } from 'vite'
import { alias, css } from './build/baseConfig'
import commonPlugins from './build/common-plugins'
import buildBundel from './build/build-bundle'
import buildEs from './build/build-es'

// https://vitejs.dev/config/
export default defineConfig(async ({ command, mode }) => {
  if (command === 'serve') {
    return {
      server: {
        host: 'abc.oppein.com',
        https: true
      },
      resolve: {
        alias
      },
      css,
      plugins: commonPlugins,
      optimizeDeps: {
        entries: ['!element-ui', '!vant']
      }
    }
  } else {
    if (mode === 'es') {
      return await buildEs()
    } else {
      return await buildBundel()
    }
  }
})

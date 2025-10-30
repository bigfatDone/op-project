import { pnpmResolve } from '../../../utils/path'
import { resolve } from './utils'
export const alias = [
  { find: '~pkg', replacement: '/packages' },
  { find: '@', replacement: '/src' },
  { find: /^~@vant/, replacement: pnpmResolve('node_modules/@vant') }
]

export const css = {
  preprocessorOptions: {
    less: {
      modifyVars: {
        hack: `true; @import "${resolve('../src/style/component-style.less')}";`
      },
      javascriptEnabled: true
    }
  }
}

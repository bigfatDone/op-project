// app: web-app-vue
// 微信 公众号: web-wexin
// 企业微信 h5: web-wxwork
// 微信小程序内h5: web-miniProgram-wexin
// 企微小程序内h5: web-miniProgram-wxwork
// 其他： web-pc

import { h5GetPlatform } from './webGetPlatform'

export type UniAppPlatform = 'web-app-vue' | 'web-wexin' | 'web-wxwork' | 'web-pc' | 'web-miniProgram-wexin' | 'web-miniProgram-wxwork'

let subdividedUniPlatform: UniAppPlatform

/**
 * 获取当前h5准确的的运行环境
 */
export function uniAppGetPlatform(): UniAppPlatform {
  if (subdividedUniPlatform) return subdividedUniPlatform

  subdividedUniPlatform = h5GetPlatform()

  return subdividedUniPlatform
}

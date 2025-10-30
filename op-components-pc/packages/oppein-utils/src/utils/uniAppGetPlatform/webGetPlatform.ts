export function h5GetPlatform() {
  const { userAgent } = navigator
  if (/micromessenger/i.test(userAgent)) {
    // 小程序
    if (userAgent.includes('miniProgram')) {
      // 企业微信h5应用
      if (userAgent.includes('wxwork')) return 'web-miniProgram-wxwork'
      // 个人微信公众号
      else return 'web-miniProgram-wexin'
    } else {
      // 企业微信h5应用
      if (userAgent.includes('wxwork')) return 'web-wxwork'
      // 个人微信公众号
      else return 'web-wexin'
    }
  }
  if (userAgent.includes('Android') || userAgent.includes('iPhone')) {
    return 'web-app-vue'
  } else {
    return 'web-pc'
  }
}

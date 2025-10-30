var env = {
  isPcPlaffrom() {
    let isPC = true
    const userAgentInfo = navigator.userAgent.toLowerCase()
    const noPcAgentList = [
      'android',
      'iphone',
      'symbianos',
      'windows phone',
      'ipad',
      'ipod',
    ]
    for (let i = 0; i < noPcAgentList.length; i++) {
      if (userAgentInfo.includes(noPcAgentList[i])) {
        isPC = false
        break
      }
    }
    return isPC
  },
  getWin() {
    let app = {
      isWechat: false,
      isWxWork: false,
      isWeixin: false,
      isApp: false,
      isH5: false,
    }
    const userAgent = window.navigator.userAgent.toLowerCase()
    if (userAgent.includes('miniprogram')) {
      // 小程序环境
      app.isWechat = true
    } else if (userAgent.includes('micromessenger')) {
      // 微信环境
      if (userAgent.includes('wxwork')) {
        // 企业微信
        app.isWxWork = true
      } else {
        app.isWeixin = true
      }
    } else if (userAgent.includes('html5plus')) {
      // app
      app.isApp = true
    } else {
      app.isH5 = true
    }
    // 切换其它环境
    if (sessionStorage.getItem('getWinSession')) {
      app.isH5 = false
      app[sessionStorage.getItem('getWinSession')] = true
    }
    return app
  },
}

export default env

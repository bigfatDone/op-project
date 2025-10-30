const getAppType = function () {
  if (!window) {
    return ''
  }
  const userAgent = window.navigator.userAgent.toLowerCase()
  if (userAgent && /(android)/i.test(userAgent)) {
    return 'android'
  } else if (userAgent && /(iphone|ipad|ipod|ios)/i.test(userAgent)) {
    return 'ios'
  } else if (userAgent && /(mobile)/i.test(userAgent)) {
    return 'mobile'
  }
  return 'pc' // pc
}

const getEnvironmentInfo = async (systemInfo) => {
  const info = {
    userAgent: null,
    isWeixin: 0, // 微信环境
    isWechat: 0, // 公众号环境
    isWxwork: 0, // 企微环境
    isDevtools: 0, // 微信开发者工具环境
    isApp: 0, // app环境
    isHvoi: 0, // 特定手机或系统
    // isWebview: $vue.$wxapp.getQuery($vue, 'isWebview') ? 1 : 0, // 是否为内嵌的webview
    appType: getAppType(),
    isPad: 0, // 是否为平板
    appid: '', // 当前环境的appid
    appVersion: '', // app版本号
    appWindowId: '', // app当前窗口window id
    getContext: '', // 进入企微的方式，值来源https://developer.work.weixin.qq.com/document/path/91789
    currentWeixinId: '', // 当前聊天的微信ID(企微userId)-临时的（根据getContext获取）
    clientType: '' // 端类型标识，值有app、wxwork、wechat、h5分别为app端、企微端、个微端、h5端
  }
  // #ifdef H5
  info.userAgent = window.navigator.userAgent.toLowerCase()
  info.isWeixin = info.userAgent.includes('micromessenger') ? 1 : 0
  info.isWxwork = info.userAgent.includes('wxwork') ? 1 : 0
  info.isWechat = (info.isWeixin || info.userAgent.includes('wechat')) && !info.isWxwork ? 1 : 0
  info.isDevtools = info.userAgent.includes('wechatdevtools') ? 1 : 0
  info.isApp = info.userAgent.includes('html5plus') ? 1 : 0
  const hvoi =
    info.userAgent.includes('huawei') ||
    info.userAgent.includes('vivo') ||
    info.userAgent.includes('oppo') ||
    info.userAgent.includes('iphone')
  info.isHvoi = hvoi ? 1 : 0
  info.isPad = info.userAgent.includes('pad') ? 1 : 0
  // #endif
  /* #ifdef MP-WEIXIN */
  const weixinType = systemInfo.platform
  if (weixinType === 'WeChat') {
    info.isWechat = 1
    info.isWxwork = 0
  } else {
    info.isWechat = 0
    info.isWxwork = 1
  }
  /* #endif */
  info.clientType = info.isApp ? 'app' : info.isWxwork ? 'wxwork' : info.isWechat ? 'wechat' : 'h5'

  return info
}

export default getEnvironmentInfo

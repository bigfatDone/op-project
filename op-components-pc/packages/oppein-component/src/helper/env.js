// ssr support
export const inBrowser = typeof window !== 'undefined'
// export const isServer = Vue.prototype.$isServer
export const ua = (inBrowser && navigator.userAgent.toLowerCase()) || ''
const _ua = (inBrowser && navigator.userAgent) || ''
const regWeiXin = ua.match(/micromessenger/i)
const regWxWork = ua.match(/wxwork/i)
const regH5plus = ua.match(/html5plus/i)
const regMiniprogram = ua.match(/miniprogram/i)
export const isWxwork = () => {
  return regWeiXin && regWeiXin[0] == 'micromessenger' && regWxWork && regWxWork[0] == 'wxwork'
}
export const isWx = () => {
  return regWxWork === null && regWeiXin && regWeiXin[0] == 'micromessenger'
}

export const isH5plus = () => {
  return regH5plus && regH5plus[0] == 'html5plus'
}

export const isMiniProgram = () => {
  return regMiniprogram && regMiniprogram[0] == 'miniprogram'
}

export const isFeishu = () => {
  return ua.indexOf('lark') > -1
}

export const isPCWidth = () => {
  if (inBrowser) {
    const clientWidth = document.body.clientWidth
    if (window.$OP_COMPONENT_MODE === 'auto' || !window.$OP_COMPONENT_MODE) {
      return clientWidth > 600
    } else if (window.$OP_COMPONENT_MODE === 'mobile') {
      return false
    } else if (window.$OP_COMPONENT_MODE === 'pc') {
      return true
    } else {
      return clientWidth > 600
    }
  } else {
    return true
  }
}

export const isAndriod = () => {
  return _ua.indexOf('Android') > -1 || ua.indexOf('Adr') > -1
}

export const isIOS = () => {
  return !!_ua.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

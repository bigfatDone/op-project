export const isDevelopment = process.env.NODE_ENV === 'development'

// ssr support
export const inBrowser = typeof window !== 'undefined'
export const ua = (inBrowser && navigator.userAgent.toLowerCase()) || ''
const regWeiXin = ua.match(/micromessenger/i)
const regWxWork = ua.match(/wxwork/i)
const regH5plus = ua.match(/html5plus/i)
// const regMiniprogram = ua.match(/miniprogram/i)
export const iswxwork = () => {
  return regWeiXin && regWeiXin[0] == 'micromessenger' && regWxWork && regWxWork[0] == 'wxwork'
}
export const isWx = () => {
  return regWxWork != null && regWeiXin[0] == 'micromessenger'
}

export const isH5plus = () => {
  return regH5plus && regH5plus[0] == 'html5plus'
}

export const isMiniProgram = () => {
  return window.__wxjs_environment === 'miniprogram'
}

export const isPCWidth = () => {
  const clientWidth = document.body.clientWidth
  return clientWidth > 500
}

export const isAndriod = () => {
  return ua.indexOf('Android') > -1 || ua.indexOf('Adr') > -1
}

export const isIOS = () => {
  return !!ua.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

export const isMobile = () => {
  return isIOS() || isAndriod()
}

export const inBrowser = typeof window !== 'undefined'
export const ua = (inBrowser && navigator.userAgent.toLowerCase()) || ''
const _ua = (inBrowser && navigator.userAgent) || ''
const regWeiXin = ua.match(/micromessenger/i)
const regWxWork = ua.match(/wxwork/i)
const regH5plus = ua.match(/html5plus/i)
const regMiniprogram = ua.match(/miniprogram/i)
export function isWxwork() {
  return regWeiXin && regWeiXin[0] === 'micromessenger' && regWxWork && regWxWork[0] === 'wxwork'
}
export function isWx() {
  return regWxWork === null && regWeiXin && regWeiXin[0] === 'micromessenger'
}

export function isH5plus() {
  return regH5plus && regH5plus[0] === 'html5plus'
}

export function isMiniProgram() {
  return regMiniprogram && regMiniprogram[0] === 'miniprogram'
}

export function isAndroid() {
  return _ua.includes('Android') || ua.includes('Adr')
}

export function isIOS() {
  return !!_ua.match(/\(i[^;]+;( U;)? CPU.+Mac OS X/)
}

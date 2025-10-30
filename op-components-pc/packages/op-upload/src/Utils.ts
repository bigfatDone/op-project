/**
 * 将生产的aliyun的url转换成正式的url
 * @param url
 * @returns
 */
export function formatOssUrl(url: string) {
  // 将opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com都替换成mtdsosscdn.oppein.com
  return url.replace(/opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/gi, 'mtdsosscdn.oppein.com')
}
// ssr support
export const inBrowser = typeof window !== 'undefined'
// export const isServer = Vue.prototype.$isServer
export const ua = (inBrowser && navigator.userAgent.toLowerCase()) || ''
const _ua = (inBrowser && navigator.userAgent) || ''
const regMiniprogram = ua.match(/miniprogram/i)
export const isMiniProgram = () => {
  return regMiniprogram && regMiniprogram[0] == 'miniprogram'
}

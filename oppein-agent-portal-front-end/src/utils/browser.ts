import Cookies from 'js-cookie'
/**
 * @param {string} url
 * @returns {Object}
 */
export function getQueryObject(url?: string) {
  url = url == null ? window.location.href : url
  const search = url.substring(url.lastIndexOf('?') + 1)
  const obj = {} as { [key: string]: string }
  const reg = /([^?&=]+)=([^?&=]*)/g
  search.replace(reg, (rs, $1, $2) => {
    const name = decodeURIComponent($1)
    let val = decodeURIComponent($2)
    val = String(val)
    obj[name] = val
    return rs
  })
  return obj
}
/**
 * @desc 获取cookie
 * @param name cookie的key
 * @returns {string}
 */
export const getCookie = (name: string) => {
  const arr = document.cookie.split('; ')
  for (let i = 0; i < arr.length; i++) {
    const arr2 = arr[i].split('=')
    if (arr2[0] === name) {
      return arr2[1]
    }
  }
  return ''
}
export function cacheToken(token?: string) {
  const _token = token || getQueryObject().token || getCookie('Oauth2-AccessToken')
  if (!sessionStorage.getItem('Oauth2-AccessToken') && _token) {
    sessionStorage.setItem('Oauth2-AccessToken', _token)
  }
}
// 这里要找一下cookie,如果出现两个Oauth2-AccessToken,就是有问题，这时删掉一个就行了,但是要保留其他的cookie
function delErrorCookie() {
  const cookies = document.cookie.split(';')
  // 如果有两个Oauth2-AccessToken，就删除一个
  const findCookie = cookies.filter(item => {
    return item.indexOf('Oauth2-AccessToken') > -1
  })
  if (findCookie.length > 1) {
    console.log(findCookie)
    findCookie.forEach(item => {
      if (item.indexOf('Oauth2-AccessToken') > -1) {
        // 删除这个cookie，保留其他cookies
        Cookies.remove('Oauth2-AccessToken', { path: '/' })
      }
    })
  }
}

export function getToken() {
  delErrorCookie()
  return (
    getQueryObject().token ||
    sessionStorage.getItem('Oauth2-AccessToken') ||
    getCookie('Oauth2-AccessToken')
  )
}
export function getTokenWithoutCookie() {
  return getQueryObject().token || sessionStorage.getItem('Oauth2-AccessToken')
}

export function removeCacheToken() {
  sessionStorage.removeItem('Oauth2-AccessToken')
}

export const inBrowser = typeof window !== 'undefined'
const ua = (inBrowser && navigator.userAgent && navigator.userAgent.toLowerCase()) || ''
export function inWxWork() {
  return ua.indexOf('wxwork') !== -1 || ua.indexOf('wechatdevtools'.toLowerCase()) !== -1
}
export function inPc() {
  const userAgentInfo = navigator.userAgent
  const Agents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPad', 'iPod']
  let flag = true
  for (let v = 0; v < Agents.length; v++) {
    if (userAgentInfo.indexOf(Agents[v]) > 0) {
      flag = false
      break
    }
  }
  return flag
}
// 判断当前环境是否是app
export function inApp() {
  return ua.indexOf('html5plus') !== -1
}

/**
 * 判断当前环境是否是小程序
 * @returns
 */
export function inMiniProgram() {
  return ua.indexOf('miniprogram') !== -1
}

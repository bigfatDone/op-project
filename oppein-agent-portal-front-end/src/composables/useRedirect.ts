const REDIRECT_URL = 'assp_redirectUrl'
import { RouteLocationNormalized } from 'vue-router'
export function useRedirect() {
  function setRedirectUrl(to: RouteLocationNormalized) {
    console.log(to)
    if (to.query?.redirectUrl) {
      sessionStorage.setItem(REDIRECT_URL, to.query.redirectUrl as string)
    }
    if (to.query?.tokenKey) {
      // FIXME: 由于统一登录平台插入多了一次?参数，导致tokenKey的值为?tokenKey=xxxx?xxxx=xxx, 目前先特殊处理一下
      if (to.query.tokenKey.toString().includes('?')) {
        const tokenKey = to.query.tokenKey.toString().split('?')[0]
        sessionStorage.setItem('tokenKey', tokenKey)
      } else {
        sessionStorage.setItem('tokenKey', to.query.tokenKey as string)
      }
    }
  }

  function getRedirectUrl() {
    const redirectUrl = sessionStorage.getItem(REDIRECT_URL)
    if (redirectUrl) {
      console.log('useRedirect', redirectUrl)
      sessionStorage.removeItem(REDIRECT_URL)
      return redirectUrl
    } else {
      return ''
    }
  }

  function getTokenKey() {
    const tokenKey = sessionStorage.getItem('tokenKey')
    if (tokenKey) {
      sessionStorage.removeItem('tokenKey')
      return tokenKey
    } else {
      return ''
    }
  }

  return {
    setRedirectUrl,
    getRedirectUrl,
    getTokenKey,
  }
}

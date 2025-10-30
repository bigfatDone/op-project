import { getQueryObject } from '@/helper/url'
import { getCookie } from '@/helper/cookieExpand'
const storege = window.sessionStorage
export function cacheToken(token) {
  if (token) {
    storege.setItem('Oauth2-AccessToken', token)
  }
  const _token = token || getQueryObject().token || getCookie('Oauth2-AccessToken')
  if (!storege.getItem('Oauth2-AccessToken') && _token) {
    storege.setItem('Oauth2-AccessToken', _token)
  }
}
export function getToken() {
  return getCookie('Oauth2-AccessToken') || getQueryObject().token || storege.getItem('Oauth2-AccessToken')
}

export function removeCacheToken() {
  storege.removeItem('Oauth2-AccessToken')
}

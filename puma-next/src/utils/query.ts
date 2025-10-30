import { tokenName } from '/@/config'
import { appCode, subAppCode } from '/@/config/app.config'

export function getOauth2AccessToken() {
  const token = getQueryString('token') || getCookie(tokenName) || sessionStorage.getItem(tokenName) || ''
  if (token && !getCookie(tokenName)) {
    setCookie(tokenName, token, 2)
    // sessionStorage.setItem(tokenName, token);
  }

  return token
}

export function getQueryString(name: string) {
  const query = window.location.href.split('?')[1]
  if (!query) return false
  const vars = query.split('&')
  for (const var_ of vars) {
    const pair = var_.split('=')
    if (pair[0] === name) {
      return pair[1]
    }
  }
  return false
}

export function getCookie(name: string) {
  const arr = document.cookie.split('; ')
  for (const element of arr) {
    const arr2 = element.split('=')
    if (arr2[0] === name) {
      return arr2[1]
    }
  }
  return ''
}

function setCookie(name: string, value: string, days: number) {
  let expires = ''
  if (days) {
    const date = new Date()
    date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000)
    expires = `; expires=${date.toUTCString()}`
  }
  document.cookie = `${name}=${value || ''}${expires}; path=/`
}

export function deleteCookie(key: string) {
  // 设置过期时间为过去的时间，使浏览器自动删除该cookie
  document.cookie = `${encodeURIComponent(key)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}

export function redirectToLogin(authUrl: string = import.meta.env.VITE_APP_LOGIN_URI) {
  // 重定向登录页面
  const uri = new URL(authUrl)
  uri.searchParams.set('AppCode', appCode as string)
  uri.searchParams.set('SubAppCode', subAppCode as string)
  uri.searchParams.set('theme', 'default')
  uri.searchParams.set('client_id', '4e49e40d-2249-452c-8940-5c6729329013')
  uri.searchParams.set('response_type', 'code')
  uri.searchParams.set('scope', 'read,write')
  uri.searchParams.set('state', '123456')
  uri.searchParams.set('err_code', 'null')
  uri.searchParams.set('redirect_uri', `${import.meta.env.VITE_APP_BASE_URL}/oauth/callback`)
  uri.searchParams.set('client_redirect_uri', window.location.href)
  window.location.href = uri.toString()
}

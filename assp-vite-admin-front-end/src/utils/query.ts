import { isFeishu } from '@oppein-component-plus/utils'
import qs from 'qs'
import { appCode, subAppCode, tokenName } from '/@/config'

export function getOauth2AccessToken() {
  const token = getQueryString('token') || getCookie(tokenName) || sessionStorage.getItem(tokenName) || ''
  if (token && !sessionStorage.getItem(tokenName)) {
    sessionStorage.setItem(tokenName, token)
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

export function deleteCookie(key: string) {
  // 设置过期时间为过去的时间，使浏览器自动删除该cookie
  // document.cookie = `${encodeURIComponent(key)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
}
function redirectToFeishu() {
  if (isFeishu()) {
    const loginUserType = getQueryString('loginUserType')
    const locationHref = window.location.href
    if (loginUserType) {
      return `${import.meta.env.VITE_FEISHULOGIN_URL}?redirectUrl=${encodeURIComponent(locationHref)}&AppCode=ASSP&SubAppCode=ASSPPC001&loginUserType=${loginUserType}`
    } else {
      return `${import.meta.env.VITE_FEISHULOGIN_URL}?redirectUrl=${encodeURIComponent(locationHref)}&AppCode=ASSP&SubAppCode=ASSPPC001`
    }
  } else {
    return ''
  }
}

export function redirectToLogin() {
  // 重定向登录页面
  sessionStorage.removeItem('Oauth2-AccessToken')
  const searchParams = new URLSearchParams()
  searchParams.append('AppCode', appCode)
  // searchParams.append('Token', token)
  searchParams.append('SubAppCode', subAppCode)
  searchParams.append('theme', 'default')
  searchParams.append('client_id', 'db84b8bc-7bba-4619-9a1b-11e313ed7fd6')
  searchParams.append('response_type', 'code')
  searchParams.append('scope', 'read,write')
  searchParams.append('state', '123456')
  searchParams.append('err_code', 'null')
  searchParams.append('redirect_uri', `${import.meta.env.VITE_APP_BASE_URL}/oauth/callback`)
  // 解析searchParams对象，删除token参数、保留其他任意参数
  const _searchParams = new URLSearchParams(window.location.search)
  const _searchParamsObj = qs.parse(_searchParams.toString())
  if (Object.hasOwnProperty.call(_searchParamsObj, 'token')) {
    delete _searchParamsObj['token']
  }
  const client_redirect_uri = `${window.location.origin}${window.location.pathname}?${qs.stringify(_searchParamsObj)}`
  searchParams.append('client_redirect_uri', client_redirect_uri)
  if (isFeishu()) {
    window.location.href = redirectToFeishu()
  } else {
    window.location.href = `${import.meta.env.VITE_APP_LOGIN_URI}/login?${searchParams.toString()}`
  }
}

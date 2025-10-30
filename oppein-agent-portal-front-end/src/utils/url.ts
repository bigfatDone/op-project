import { getToken, inMiniProgram } from './browser'
/**
 * 外链接跳转要添加token, 尤其是小程序体系下，由于sessionStorage不共享，所以需要在url上添加token
 * @param path
 * @returns
 */
export function linkWithToken(path: string, force = false, tokenKey?: string, token?: string) {
  if (!tokenKey) {
    tokenKey = 'token'
  }
  const _token = token || getToken()
  const sign = path.indexOf('?') !== -1 ? '&' : '?'
  if (force || inMiniProgram()) {
    return path + `${sign}${tokenKey}=${_token}`
  } else {
    return path
  }
}

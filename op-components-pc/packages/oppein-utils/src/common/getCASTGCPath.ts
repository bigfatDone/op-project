import { BaseURL } from '@src/common/baseUrl'
import { EnvMode } from './envMode'

/**
 * 获取需要CASTGC cookie的页面的url
 * @param url
 * @param AppCode
 * @param SubAppCode
 * @returns
 */
export function getCASTGCPath(arg: { url: string; AppCode: string; SubAppCode: string; envMode: EnvMode; Oauth2AccessToken: string }) {
  const { url, AppCode, SubAppCode, envMode, Oauth2AccessToken } = arg
  const client_redirect_uri = `${url}`
  return `${BaseURL[envMode]}oauth/castgtCookieCallback?client_redirect_uri=${encodeURIComponent(
    client_redirect_uri
  )}&AppCode=${AppCode}&SubAppCode=${SubAppCode}&Oauth2-AccessToken=${Oauth2AccessToken}`
}

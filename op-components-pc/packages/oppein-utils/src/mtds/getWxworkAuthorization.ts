import { BaseURL } from '@src/common/baseUrl'
import { EnvMode } from '@src/common/envMode'
import { UserGroup, WxworkAppInfo } from './WxworkAppInfo'

interface GetWxworkAuthorizationArg {
  AppCode: string
  SubAppCode: string
  envMode: EnvMode
  userGroup: UserGroup
}
/**
 * 通过重定向获取企微授权code
 */
export function getWxworkAuthorization(arg: GetWxworkAuthorizationArg) {
  const { AppCode, SubAppCode, envMode, userGroup } = arg
  const authorizationUrl = BaseURL[envMode] + 'appcenter/anonymous/wx/cp/oauth2/authorization'
  const params = {
    corpId: WxworkAppInfo[envMode][userGroup].appid,
    agentId: WxworkAppInfo[envMode][userGroup].agentid,
    AppCode,
    SubAppCode,
    redirectURI: location.href
  }
  const url = new URL(authorizationUrl)
  Object.keys(params).forEach((k) => {
    const key: keyof typeof params = k as keyof typeof params
    url.searchParams.append(key, params[key])
  })
  location.href = url.toString()
}

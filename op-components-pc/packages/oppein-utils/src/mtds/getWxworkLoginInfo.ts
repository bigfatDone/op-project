import { EnvMode } from '@src/common/envMode'
import { reqThirdPartyLogin } from '@src/request/oauth/thirdParty/login/post'
import { UserGroup, WxworkAppInfo } from './WxworkAppInfo'
interface GetWxworkLoginInfoArg {
  tpAuthCode: string
  envMode: EnvMode
  userGroup: UserGroup
}
/**
 * 在企微中获取mtds token
 */
export async function getWxworkLoginInfo(arg: GetWxworkLoginInfoArg) {
  const { envMode, tpAuthCode, userGroup } = arg
  const appInfo = WxworkAppInfo[envMode][userGroup]
  const params = {
    tpPlatformId: `${appInfo.appid}${appInfo.agentid}`,
    tpPlatform: 'app-cp',
    tpAuthCode
  }
  const data = await reqThirdPartyLogin(params)
  return data
}

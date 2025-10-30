import { EnvMode } from '@src/common/envMode'
import { reqThirdPartyLogin } from '@src/request/oauth/thirdParty/login/post'
import { WexinAppInfo } from './WexinAppInfo'

interface GetWexinLoginInfoArg {
  tpAuthCode: string
  envMode: EnvMode
}
/**
 * 在个微中获取token
 */
export async function getWexinLoginInfo(arg: GetWexinLoginInfoArg) {
  const { envMode, tpAuthCode } = arg
  const params = {
    tpPlatformId: WexinAppInfo[envMode].appid,
    tpPlatform: 'sn-weixin',
    tpAuthCode
  }
  const data = await reqThirdPartyLogin(params)
  return data
}

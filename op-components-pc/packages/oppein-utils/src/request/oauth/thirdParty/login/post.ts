import { ResponseType } from '@src/common/responseType'
import { selfAxios } from '@src/axios/selfAxios'

export interface ReqThirdPartyLoginParams {
  tpPlatformId: string
  tpPlatform: string
  tpAuthCode: string
}
export interface ReqThirdPartyLoginResponse {
  authorizeIdentityType: string
  authorizeStatus: string
  expiresIn: number
  randomCode: string
  refreshToken: string
  refreshTokenExpiredSeconds: number
  token: string
  tokenExpiredSeconds: number
}
/**
 * 个微企微获取登录信息，包括token
 * @param params
 */
export async function reqThirdPartyLogin(params: ReqThirdPartyLoginParams) {
  const axiosParams: ReqThirdPartyLoginParams = {
    tpPlatformId: params.tpPlatformId,
    tpPlatform: params.tpPlatform,
    tpAuthCode: params.tpAuthCode
  }
  const {
    data: { data }
  } = await selfAxios.post<ResponseType<ReqThirdPartyLoginResponse>>('/oauth/thirdParty/login', axiosParams, {
    _cache: true,
    _needToken: true,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })
  return data
}

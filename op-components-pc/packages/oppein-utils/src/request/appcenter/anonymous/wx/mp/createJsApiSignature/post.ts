import { selfAxios } from '@src/axios/selfAxios'
import { ResponseType } from '@src/common/responseType'
import { WxCpCreateJsApiSignatureCmd, WxCpJsApiSignatureCO } from '../../cp/createJsApiSignature/post'

/**
 * 获取微信-JS-SDK签名
 * @param params
 * @returns
 */
export async function reqMpCreateJsApiSignature(params: WxCpCreateJsApiSignatureCmd) {
  const {
    data: { data }
  } = await selfAxios.post<ResponseType<WxCpJsApiSignatureCO>>('/appcenter/anonymous/wx/mp/createJsApiSignature', params)
  return data
}

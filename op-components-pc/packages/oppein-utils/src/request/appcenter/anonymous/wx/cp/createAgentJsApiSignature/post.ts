import { selfAxios } from '@src/axios/selfAxios'
import { ResponseType } from '@src/common/responseType'
import { WxCpCreateJsApiSignatureCmd, WxCpJsApiSignatureCO } from '../createJsApiSignature/post'

/**
 * // 企微-应用签名
 * @param params
 * @returns
 */
export async function reqCreateAgentJsApiSignature(params: WxCpCreateJsApiSignatureCmd) {
  const {
    data: { data }
  } = await selfAxios.post<ResponseType<WxCpJsApiSignatureCO>>('/appcenter/anonymous/wx/cp/createAgentJsApiSignature', params)
  return data
}

import { selfAxios } from '@src/axios/selfAxios'
import { ResponseType } from '@src/common/responseType'

export interface WxCpCreateJsApiSignatureCmd {
  // 企微
  corpId?: string
  // 企微
  agentId?: string
  url: string
  // 微信
  appid?: string
}
export interface WxCpJsApiSignatureCO {
  corpId: string
  nonceStr: string
  signature: string
  timestamp: number
  url: string
}
/**
 * // 企微-JS-SDK签名
 * @param params
 * @returns
 */
export async function reqCreateJsApiSignature(params: WxCpCreateJsApiSignatureCmd) {
  const {
    data: { data }
  } = await selfAxios.post<ResponseType<WxCpJsApiSignatureCO>>('/appcenter/anonymous/wx/cp/createJsApiSignature', params)
  return data
}

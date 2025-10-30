import { selfAxios } from '@src/axios/selfAxios'
/**
 * 需要解密的有序字符集
 */
export type PostDecryptParams = string[]

/**
 * 返回 解密后有序的集合
 */
export interface PostDecryptResponse {
  /**
   * 响应状态，true为正常，false为异常
   */
  status?: boolean
  /**
   * 响应消息
   */
  message?: string
  /**
   * 响应状态码
   */
  code?: string
  /**
   * Trace ID
   */
  tid?: string
  /**
   * 异常全量信息
   */
  debug?: {}
  data?: string[]
}

/**
 * 解密
 */
export async function postDecrypt(params: PostDecryptParams) {
  const { data } = await selfAxios.post<PostDecryptResponse>(`/unifiedcheck/designsecurity/decrypt`, params)
  return data?.data
}

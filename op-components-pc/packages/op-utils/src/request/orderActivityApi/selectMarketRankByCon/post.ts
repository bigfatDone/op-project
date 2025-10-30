import { selfAxios } from '@src/axios/selfAxios'
export interface PostSelectMarketRankByConParams {
  /**
   * 商场编码
   */
  orgNo: string
  /**
   * 事业线编码
   */
  marketClassify: string
}

export interface PostSelectMarketRankByConResponse {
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
  data?: {}
}

/**
 * 根据商场编码+事业线组合  查询匹配的市场等级
 */
export async function postSelectMarketRankByCon(params: PostSelectMarketRankByConParams) {
  const { data } = await selfAxios.post<PostSelectMarketRankByConResponse>(`/ma/orderActivityApi/selectMarketRankByCon`, params)
  return data?.data
}

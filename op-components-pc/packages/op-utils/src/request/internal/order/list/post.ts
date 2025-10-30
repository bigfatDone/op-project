import { selfAxios } from '@src/axios/selfAxios'
export interface PostOrderListParams {
  serviceIdList: string[]
}

export interface PostOrderListResponse {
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
  data: {
    telEncrypt: string
  }[]
}

/**
 * 查询服务单-列表
 */
export async function postOrderList(params: PostOrderListParams) {
  const { data } = await selfAxios.post<PostOrderListResponse>(`/internal/order/list`, params)
  return data?.data
}

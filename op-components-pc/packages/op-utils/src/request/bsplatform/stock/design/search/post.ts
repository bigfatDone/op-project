import { selfAxios } from '@src/axios/selfAxios'
export type PostSearchParams = {
  base?: string
  productId?: string
  colours?: string
  materialsType?: string
  materialsName?: string
  status?: string
  chargeChannel?: string
  marketClassify?: string
  no?: string
  chargeType?: string
  secondaryCategory?: string
  orderType?: string
}[]

export interface PostSearchResponse {
  data?: {
    id?: number
    appCode?: string
    subAppCode?: string
    type?: string
    productId?: string
    businessId?: string
    unit?: string
    totalStock?: number
    stock?: number
    lockedStock?: number
    deductedStock?: number
    minStock?: number
    materialsType?: string
    materialsName?: string
    marketClassify?: string
    no?: string
    status?: string
    stockCharge?: number
    transitStock?: number
    chargeType?: string
    secondaryCategory?: string
    chargeChannel?: string
    orderType?: string
    availability?: number
    colours?: string
    base?: string
    applicableApp?: string
    remark?: string
    charge?: number
  }[]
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
}

/**
 * 库存查询:外部业务查询库存
 */
export async function postSearch(params: PostSearchParams) {
  const { data } = await selfAxios.post<PostSearchResponse>(`/bsplatform/stock/design/search`, params)
  return data?.data
}

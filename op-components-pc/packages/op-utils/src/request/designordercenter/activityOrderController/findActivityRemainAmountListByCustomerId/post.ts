import { selfAxios } from '@src/axios/selfAxios'
export interface PostFindActivityRemainAmountListByCustomerIdParams {
  /**
   * 客户ID
   */
  customerId?: string
  /**
   * 客户类型;0经销商, 1C端客户
   */
  customerType?: number
}

export interface PostFindActivityRemainAmountListByCustomerIdResponse {
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
  data?: {
    id?: string
    /**
     * 客户ID
     */
    customerId?: string
    /**
     * 客户类型;0经销商 1C端客户
     */
    customerType?: number
    /**
     * 活动ID
     */
    activityId?: string
    /**
     * 活动名称
     */
    activityName?: string
    /**
     * 报名数量
     */
    quantity?: number
    /**
     * 已支付金额
     */
    amount?: number
    /**
     * 已使用费用
     */
    useAmount?: number
    /**
     * 剩余金额
     */
    remainAmount?: string
    /**
     * 所属事业线
     */
    belongMarketClassify?: string
  }[]
}

/**
 * 根据客户ID和客户类型查询活动剩余金额列表
 */
export async function postFindActivityRemainAmountListByCustomerId(params: PostFindActivityRemainAmountListByCustomerIdParams) {
  const { data } = await selfAxios.post<PostFindActivityRemainAmountListByCustomerIdResponse>(
    `/designordercenter/activityOrderController/findActivityRemainAmountListByCustomerId`,
    params
  )
  return data?.data
}

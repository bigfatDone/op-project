import { selfAxios } from '@src/axios/selfAxios'
export interface PostGetCustomerOrderListByOrderIdListParams {
  /**
   * 类型
   */
  type?: string
  /**
   * ID
   */
  id?: string
  /**
   * ID列表
   */
  idList?: string[]
  /**
   * 客户ID
   */
  customerId?: string
  /**
   * 客户类型
   */
  customerType?: string
  /**
   * 客户分单批次号
   */
  splitBatchNo?: string
  /**
   * 客户分单分组ID
   */
  splitGroupId?: string
  /**
   * 客户分单分组ID
   */
  splitGroupIdList?: string[]
  /**
   * 上游关联单据ID
   */
  relateOrderId?: string
  /**
   * 上游关联单据类型
   */
  relateOrderType?: string
  /**
   * 关联订单ID
   */
  orderId?: string
  /**
   * 关联订单ID列表
   */
  orderIdList?: string[]
  /**
   * 关联订单NO
   */
  orderNo?: string
  /**
   * 关联订单NO列表
   */
  orderNoList?: string[]
  /**
   * 关联订单类型
   */
  orderType?: string
  /**
   * 关联订单来源
   */
  orderSource?: string
  /**
   * 关联订单是否已取消 0 否 1 是
   */
  isOrderCancel?: number
  /**
   * 关联订单是否可编辑 0 否 1 是
   */
  isOrderEditable?: number
  /**
   * 品牌
   */
  brand?: string
  /**
   * 品类
   */
  category?: string
  /**
   * 产品渠道
   */
  productChannel?: string
  /**
   * 状态
   */
  status?: number
  pageNo?: number
  pageSize?: number
  orderDescs?: {
    col?: string
    desc?: boolean
  }[]
  bizScenario?: {
    bizId?: string
    useCase?: string
    scenario?: string
  }
}

export interface PostGetCustomerOrderListByOrderIdListResponse {
  data?: {
    /**
     * ID
     */
    id?: string
    /**
     * 客户ID
     */
    customerId?: string
    /**
     * 客户类型
     */
    customerType?: string
    /**
     * 客户主合同ID
     */
    customerMainContactNoId?: string
    /**
     * 客户分单批次号
     */
    splitBatchNo?: string
    /**
     * 客户分单分组ID
     */
    splitGroupId?: string
    /**
     * 上游关联单据ID
     */
    relateOrderId?: string
    /**
     * 上游关联单据类型
     */
    relateOrderType?: string
    /**
     * 关联订单ID
     */
    orderId?: string
    /**
     * 关联订单类型
     */
    orderType?: string
    /**
     * 关联订单来源
     */
    orderSource?: string
    /**
     * 状态
     */
    status?: number
    /**
     * 品牌
     */
    brand?: string
    /**
     * 品类
     */
    category?: string
    /**
     * 产品渠道
     */
    productChannel?: string
  }[]
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
}

/**
 * 根据 关联订单ID 获取客户订单
 */
export async function postGetCustomerOrderListByOrderIdList(params: PostGetCustomerOrderListByOrderIdListParams) {
  const { data } = await selfAxios.post<PostGetCustomerOrderListByOrderIdListResponse>(
    `/designordercenterapi/internal/customerOrder/getCustomerOrderListByOrderIdList`,
    params
  )
  return data?.data
}

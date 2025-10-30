import { selfAxios } from '@src/axios/selfAxios'
export interface PostMatchCheckTypesSingleParams {
  /**
   * “统一选择-加入清单” 检查点 =unified_choice_join_detail ；“统一选择-促销检查” 检查点 = mtds_jsjys ; "价费分离 + 促销算价" 检查点  = price_jsjys_merge
   */
  checkPoint?: string
  /**
   * 组织编码
   */
  orgNo?: string
  data?: {
    /**
     * 唯一标识
     */
    uniqueId?: string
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
     * 事业线
     */
    marketClassify?: string
    /**
     * 数据类型:PRODUCT
     */
    businessType?: string
  }[]
}

export interface PostMatchCheckTypesSingleResponse {
  code?: string
  data: {
    checkTypes: {
      /**
       * 检查项名称
       */
      checkTypeName: string
      /**
       * 检查项编码
       */
      code: string
      /**
       * 检查项id
       */
      id: string
    }[]
    /**
     * 唯一标识
     */
    uniqueId: string
  }[]
  message?: string
  status?: boolean
}

/**
 * 单一检查项匹配接口
 */
export async function postMatchCheckTypesSingle(params: PostMatchCheckTypesSingleParams) {
  const { data } = await selfAxios.post<PostMatchCheckTypesSingleResponse>(`/designapi/design/unifiedCheckApi/matchCheckTypesSingle`, params)
  return data?.data
}

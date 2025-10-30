import { selfAxios } from '@src/axios/selfAxios'
export interface PostPageByCriteriaParams {
  /**
   * BizScenario（业务场景）= bizId + useCase + scenario, which can uniquely identify a user scenario.
   */
  bizScenario?: string
  /**
   * 当前页，默认 1
   */
  pageNo?: number & string
  /**
   * 每页显示条数，默认 10
   */
  pageSize?: number & string
  /**
   * 分页排序规则
   */
  orderDescs?: {
    /**
     * 排序字段
     */
    col?: string
    /**
     * 是否降序排列
     */
    desc?: boolean
  }[]
  id?: number
  excludedIds?: number[]
  name?: string
  productType?: 'CUSTOMIZED' | 'STANDARD' | 'SAMPLE' | 'COUPON' | 'MATERIALS' | 'QUOTATION' | 'SELF'
  combination?: boolean
  status?: 'ENABLE' | 'DISABLE'
  creator?: string
  brand?: string
  category?: string
  applicableProductChannels?: string[]
  no?: string
  noList?: string[]
  noLikeList?: string[]
  orgId?: string
  effectiveStartTime?: string
  effectiveEndTime?: string
  expirationStartTime?: string
  expirationEndTime?: string
  appCode?: string
  subAppCode?: string
  categoryId?: number
  classificationId?: number
  orgType?: string
  matchRuleId?: string
  matchRuleIds?: string[]
  pricingMethod?: 'QUANTITY' | 'METER' | 'SPREAD'
  lastUpdator?: string
  lastUpdateDtStart?: string
  lastUpdateDtEnd?: string
  attributeCon?: {
    attributeCode?: string
    attributeValues?: string[]
    searchType?: 'EQ' | 'NE' | 'LT' | 'GT' | 'LE' | 'GE' | 'LIKE' | 'MATCH_PHRASE' | 'MATCH' | 'EXIST' | 'NOT_EXIST'
  }[]
  searchKeyWord?: string
  selectColumns?: string[]
  searchAfter?: {}[]
  createStartTime?: string
  createEndTime?: string
}

export interface PostPageByCriteriaResponse {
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
    /**
     * 查询数据列表
     */
    records: {
      /**
       * 产品ID
       */
      id?: number
      /**
       * 产品名称
       */
      name?: string
      /**
       * 产品主图
       */
      image?: string
      /**
       * 自营品目录ID
       */
      selfCatalogId?: string
      /**
       * 一级目录
       */
      catalog1?: string
      /**
       * 二级目录
       */
      catalog2?: string
      /**
       * 三级目录
       */
      catalog3?: string
      /**
       * 四级目录
       */
      catalog4?: string
      /**
       * 品牌
       */
      brand?: string
      /**
       * 品类
       */
      category?: string
      /**
       * 产品状态 (ENABLE: 启用 DISABLE:禁用)
       */
      status?: 'ENABLE' | 'DISABLE'
    }[]
    /**
     * 总数
     */
    total?: number & string
    /**
     * 每页显示条数
     */
    size?: number & string
    /**
     * 当前页
     */
    current?: number & string
  }
}

/**
 * 分页查询自营品列表
 */
export async function postPageByCriteria(params: PostPageByCriteriaParams) {
  const { data } = await selfAxios.post<PostPageByCriteriaResponse>(`/bffmall/product/pageByCriteria`, params)
  return data?.data
}

import { selfAxios } from '@src/axios/selfAxios'
export interface PostGetAttributeDataListParams {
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
  /**
   * 属性ID
   */
  attributeId: string
  /**
   * 业务对象ID
   */
  productId?: string
  /**
   * 查询条件的关键字，保留，暂时不实现
   */
  searchWord?: string
}

export interface PostGetAttributeDataListResponse {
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
  data?: {
    columns?: {
      /**
       * 列编码
       */
      columnCode?: string
      /**
       * 列名字
       */
      columnName?: string
    }[]
    dataList?: {
      /**
       * 查询数据列表
       */
      records?: string &
        {
          /**
           * 表示该数据列的值
           */
          value: string
          /**
           * 表示该数据列的显示值
           */
          displayName?: string
          /**
           * 表示该数据列的编码
           */
          data?: {
            key?: {}
          }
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
    isPage?: boolean
  }
}

/**
 * 获取属性数据
 */
export async function postGetAttributeDataList(params: PostGetAttributeDataListParams) {
  const { data } = await selfAxios.post<PostGetAttributeDataListResponse>(`/bsplatform/attributeDefinition/getAttributeDataList`, params, { _cache: true })
  return data
}

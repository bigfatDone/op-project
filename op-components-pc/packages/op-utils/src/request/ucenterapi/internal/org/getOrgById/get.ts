import { selfAxios } from '@src/axios/selfAxios'
export interface GetGetOrgByIdParams {
  orgId: string | number
}

export interface GetGetOrgByIdResponse {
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
    /**
     * 商场ID
     */
    orgId?: string
    /**
     * 商场名称
     */
    orgName?: string
    /**
     * 商场简称
     */
    orgSimpleName?: string
    /**
     * 商场编号
     */
    orgNo?: string
    /**
     * 商场传真号码
     */
    orgFax?: string
    /**
     * 商场邮政编码
     */
    orgZipcode?: string
    /**
     * 商场电话号码
     */
    orgTel?: string
    /**
     * 商场通讯地址
     */
    orgPostalAddress?: string
    /**
     * 商场所在行政区划
     */
    orgRegion?: string
    /**
     * 商场所在行政区划路径名称
     */
    orgRegionPidsName?: string
    /**
     * 商场所在详细地址
     */
    orgAddress?: string
    /**
     * 商场备注
     */
    orgRemarks?: string
    /**
     * 商场经销商类型
     */
    orgAgentType?: string
    /**
     * 商场经销商类型名称
     */
    orgAgentTypeName?: string
    /**
     * 商场经销商编码
     */
    orgAgentCode?: string
    /**
     * 商场是否测试数据（默认：0正常，1测试）
     */
    orgIsDataType?: number
    /**
     * 商场是否淘汰商场（默认：0正常，1淘汰）
     */
    orgIsValidAgent?: number
    /**
     * 经销商性质
     */
    orgAgentNature?: string
    /**
     * 经销商性质名称
     */
    orgAgentNatureName?: string
    /**
     * 经销商创建时间
     */
    orgCreateDate?: number
  }
}

/**
 * 根据 组织Id 获取组织信息
 */
export async function reqGetOrgById(params: GetGetOrgByIdParams) {
  const { data } = await selfAxios.get<GetGetOrgByIdResponse>(`/ucenterapi/internal/org/getOrgById`, { params: params })
  return data?.data
}

import { selfAxios } from '@src/axios/selfAxios'
export interface GetQueryByServiceIdParams {
  serviceId?: string | number
}

export interface GetQueryByServiceIdResponse {
  status?: boolean
  message?: string
  code?: string
  tid?: string
  debug?: {}
  data?: {
    /**
     * 客户ID
     */
    customerId?: string
    /**
     * 主客户平台ID
     */
    mainCustomerId?: string
    /**
     * 客户编号
     */
    no?: string
    /**
     * 客户姓名
     */
    name?: string
    /**
     * 客户电话
     */
    tel?: string
    /**
     * 第三联系方式
     */
    otherContact?: string
    /**
     * 年龄
     */
    age?: string
    /**
     * 性别
     */
    sex?: string
    /**
     * 职业
     */
    professional?: string
    /**
     * 客户地址行政区划
     */
    region?: string
    /**
     * 客户地址行政区划
     */
    regionText?: string
    /**
     * 客户详情地址
     */
    address?: string
    /**
     * 微信
     */
    weixin?: string
    /**
     * 客户微信身份ID
     */
    openid?: string
    /**
     * qq
     */
    qq?: string
    /**
     * 邮箱
     */
    email?: string
    /**
     * 备注
     */
    remark?: string
    /**
     * 所属导购名称
     */
    salesman?: string
    /**
     * 所属导购ID
     */
    salesmanId?: string
    /**
     * 所属组织(商场) ID
     */
    orgId?: string
    /**
     * 建档门店 ID
     */
    shopId?: string
    /**
     * 所属门店名称
     */
    shopName?: string
    /**
     * 所属部门ID
     */
    departmentId?: string
    /**
     * 服务号id
     */
    serviceId?: string
    /**
     * 服务号编码
     */
    serviceNo?: string
    /**
     * 渠道来源
     */
    sourceChannel?: string
    /**
     * 客户来源
     */
    customerSource?: string
    /**
     * 客户来源备注
     */
    customerSourceNotes?: string
    /**
     * 星标客户
     */
    customerRank?: string
    /**
     * 客户预算
     */
    customerBudget?: string
    /**
     * 客户电话加密串
     */
    telEncrypt?: string
  }
}

/**
 * 根据服务号id查询服务号信息
 */
export async function getQueryByServiceId(params: GetQueryByServiceIdParams) {
  const { data } = await selfAxios.get<GetQueryByServiceIdResponse>(`/designordercenter/customer/queryByServiceId`, { params: params })
  return data?.data
}

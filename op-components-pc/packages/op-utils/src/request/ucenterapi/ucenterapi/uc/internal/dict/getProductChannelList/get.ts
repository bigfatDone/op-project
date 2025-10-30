import { selfAxios } from '@src/axios/selfAxios'
export interface GetGetProductChannelListParams {
  /**
   * 非必填 传入条件可筛选数据
   */
  brand: string | number
  /**
   * 非必填 传入条件可筛选数据
   */
  category: string | number
}

export interface GetGetProductChannelListResponse {
  status: boolean
  code: string
  message: string
  data: {
    /**
     * 产品渠道编码
     */
    productChannelCode: string
    /**
     * 产品渠道名称
     */
    productChannelName: string
    /**
     * 品牌
     */
    brand: string
    /**
     * 品类
     */
    category: string
    /**
     * 产品渠道数字编码
     */
    productChannelNumber: string
  }[]
}

/**
 * 获取 产品渠道
 */
export async function getGetProductChannelList(params: GetGetProductChannelListParams) {
  const { data } = await selfAxios.get<GetGetProductChannelListResponse>(`/ucenterapi/ucenterapi/uc/internal/dict/getProductChannelList`, {
    params: params,
    _cache: true
  })
  return data?.data
}

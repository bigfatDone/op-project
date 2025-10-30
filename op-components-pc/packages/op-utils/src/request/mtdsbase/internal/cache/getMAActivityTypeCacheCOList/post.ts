import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

interface ReqGetMAActivityTypeCacheCOListParams {
  /**
   * 门店ID
   */
  shopId?: string
  /**
   * 品牌
   */
  brand?: string
  /**
   * 品类
   */
  category?: string
  /**
   * 所属营销先标识
   */
  orgBelongMarketClassify?: string
  /**
   * 是否有效，只有这个参数能够减少请求次数
   */
  effective?: string
  /**
   * 定制品
   */
  productType: string
}
export interface ReqGetMAActivityTypeCacheCOListResponseItem {
  children: null
  code: string
  description: null
  dictLocaleList: null
  effective: number
  extendAttr1: null
  extendAttr2: null
  extendAttr3: null
  id: null
  label: string
  parentId: null
  parentIds: null
  parentIdsName: null
  platformType: null
  remarks: null
  sort: null
  type: null
  value: string
}
/**
 * 获取活动列表
 * 外部不建议直接使用，目前传单、group、快速遗留单有用
 * @param params
 * @returns
 */
export const reqGetMAActivityTypeCacheCOList = async (params: ReqGetMAActivityTypeCacheCOListParams) => {
  const { data } = await selfAxios.post<OpResponseType<ReqGetMAActivityTypeCacheCOListResponseItem[]>>(
    '/mtdsbase/internal/cache/getMAActivityTypeCacheCOList',
    params
  )
  return data.data
}

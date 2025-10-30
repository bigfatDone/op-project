import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

export interface ReqProductRelationParams {
  brand: string
  category: string
  productCategory: string
  old: number
}
/**
 * 通过产品类别获取的标准品一级目录列表
 */
export interface ReqProductRelationResponse {
  classify1: string
}
/**
 * 根据品牌、品类、产品类别、是否遗留单 获取标准品一级目录
 * 订单规则中配置的对应值
 * @param params
 */
export async function reqProductRelation(params: ReqProductRelationParams) {
  // TODO:增加返回类型
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<ReqProductRelationResponse[]>>('/mtdsretail/linkage/productRelation', params, { _cache: true })
  return data
}

import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'
interface ReqGetBelongOrderClassifyParams {
  // 订单no
  orderNos: string
}
interface ReqGetBelongOrderClassifyResponse {
  [key: string]: {
    brand: string
    category: string
    orgBelongMarketClassify: string
    productChannel: string
  }
}
/**
 * 根据订单编号查询订单品牌、品类、产品类别、所属事业线
 * 带缓存
 * @param {*} data
 * @returns
 */
export async function reqGetBelongOrderClassify(params: ReqGetBelongOrderClassifyParams) {
  const { data } = await selfAxios.get<OpResponseType<ReqGetBelongOrderClassifyResponse>>('/designapi/design/getBelongOrderClassify', { params, _cache: true })
  return data.data
}

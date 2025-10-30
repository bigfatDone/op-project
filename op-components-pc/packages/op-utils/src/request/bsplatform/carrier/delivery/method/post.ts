import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'
interface ReqDeliveryParams {
  // carrierCode	string	非必须 承运商编码
  carrierCode?: string
  // destinationRegion	string	非必须 目的地行政编码
  destinationRegion: string
  // originRegion	string	非必须 始发地行政编码
  originRegion?: string
}
/**
 * 根据条件查询配送方式
 * @param params
 * @returns
 */
export async function reqDelivery(params: ReqDeliveryParams) {
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<string[]>>('/bsplatform/carrier/delivery/method', params, { _cache: true })
  return data
}

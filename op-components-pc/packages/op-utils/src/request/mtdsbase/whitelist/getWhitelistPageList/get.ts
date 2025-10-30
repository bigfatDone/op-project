import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'
interface GetWhitelistPageListParams {
  businessType: string
  pageSize: number
  pageNo: number
}
type GetWhitelistPageListResponse = any
/**
 * mtds获取白名单列表，最大500行
 * @param {*} data
 * @returns
 */
export async function reqGetWhitelistPageList(params: GetWhitelistPageListParams) {
  const { data } = await selfAxios.get<OpResponseType<GetWhitelistPageListResponse[]>>('/dmtdsbase/whitelist/getWhitelistPageList', { params, _cache: true })
  return data.data
}

import { ReqGetDetailByIdsResponse, reqGetDetailByIds } from '@src/request/bsplatform/commodity/getDetailByIds/post'

const detailMap = new Map<string, ReqGetDetailByIdsResponse>()
/**
 * 根据商品id或产品id 获取商品详情，带有缓存
 * @param ids
 * @returns
 */
export async function getProductDetail(ids: string[]): Promise<ReqGetDetailByIdsResponse[]> {
  const newIds = ids.filter((id) => {
    return !detailMap.get(id)
  })
  const newDetail = await reqGetDetailByIds(newIds)
  newDetail.forEach((d) => {
    const { id } = d
    detailMap.set(id, d)
  })
  return ids.map((id) => detailMap.get(id) as ReqGetDetailByIdsResponse).filter((i) => i)
}

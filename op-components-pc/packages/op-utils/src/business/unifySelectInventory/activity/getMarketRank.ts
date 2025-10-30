import { postSelectMarketRankByCon } from '@src/request/orderActivityApi/selectMarketRankByCon/post'
/**
 *
 * @param param0
 * @param param0.options 传入统一选择的searchOption
 * @param param0.orgNo (this.org || this.userInfo).orgNo
 * @returns
 */
export async function getUnifySelectInventoryMarketRank({
  options,
  orgNo,
  getMarketRankByCon
}: {
  options: { marketClassify: string }
  orgNo: string
  getMarketRankByCon?: typeof postSelectMarketRankByCon
}) {
  const { marketClassify } = options || {}
  if (marketClassify) {
    const innerGetMarketRankByCon = getMarketRankByCon || postSelectMarketRankByCon
    // 根据商场编码+事业线组合 查询匹配的市场等级
    const data = await innerGetMarketRankByCon({
      marketClassify,
      orgNo
    })

    return data
  }
  return null
}

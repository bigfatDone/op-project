import { postSearch } from '@src/request/bsplatform/stock/design/search/post'
/**
 * 统一选择获取RegActivityStocks
 * @param param0
 * @param param0.getActivityStock 接口 bsplatform/stock/design/search
 * @param param0.orgNo 经销商编号，统一选择中通过 this.org.orgNo 获得
 * @returns
 */
export async function getUnifySelectInventoryRegActivityStocks({ getActivityStock, orgNo }: { getActivityStock?: typeof postSearch; orgNo: string }) {
  const innerGetActivityStock = getActivityStock || postSearch
  const stocks = (await innerGetActivityStock([{ marketClassify: orgNo }])) || []
  return (
    stocks &&
    stocks.reduce((map, { id: stockId, businessId, productId: classifyId, materialsName: classifyName, colours: extraFields, stock: inventoryQty }) => {
      let arr = map.get(businessId)
      !arr && map.set(businessId, (arr = []))
      arr.push({
        stockId,
        classifyId,
        classifyName,
        extraFields,
        inventoryQty
      })

      return map
    }, new Map())
  )
}

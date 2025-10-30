/**
 * 获取促销类型时需要调统一检查接口时需要的参数
 * 接口url:/unifiedcheck/universalCheckApi/requestCheckByParams
 * @param param0
 * @returns
 */
export function getUnifySelectInventoryActivityRequestCheckParams({
  joinDetailCheckTypes,
  checkProductChannel,
  checkBrand,
  checkCategory,
  regActivities,
  regActivityStocks,
  orgNo,
  marketRank,
  leave,
  repeatOrder,
  orderCategory,
  orderType,
  productType,
  activityType,
  commodityList
}: {
  joinDetailCheckTypes: { code: unknown }[]
  checkProductChannel: string
  checkBrand: string
  checkCategory: string
  regActivities?: Map<string, { remainAmount: unknown }>
  regActivityStocks: Map<string, unknown[]>
  orgNo: string
  marketRank: string
  leave: number
  repeatOrder: number
  orderCategory: string
  orderType: string
  productType: string
  activityType: string
  commodityList: {
    packageSize: number
    quantity: unknown
    no: string
    commodityId: string
    activityTypeId?: string
    activityTypeName?: string
    paramConfig?: Record<string, unknown>
  }[]
}) {
  return {
    checkTypes: joinDetailCheckTypes.map(({ code }) => code).join(','),
    params: JSON.stringify({
      orgNo,
      productChannel: checkProductChannel,
      brand: checkBrand,
      category: checkCategory
    }),
    checkDatas: {
      activityInfo: null,
      regActivity:
        regActivities &&
        Array.from(regActivities.entries()).map(([activityTypeId, { remainAmount: remainingAmount }]) => ({
          activityTypeId,
          remainingAmount,
          activityInventory: regActivityStocks.get(activityTypeId) || []
        })),
      orderInfo: [
        {
          orderParams: JSON.stringify({
            orgNo,
            productChannel: checkProductChannel,
            brand: checkBrand,
            category: checkCategory,
            marketRank: marketRank,
            leave,
            repeatOrder,
            orderCategory,
            orderType,
            productType,
            activityType
          }),
          commodities: commodityList.map(({ packageSize, quantity, no: unionCode, commodityId: productId, paramConfig }) => {
            const result: {
              productId: string
              quantity: unknown
              unionCode: string
              packageSize?: number
              // 是否满足促销时使用
              extraFields?: string
            } = {
              productId,
              quantity,
              unionCode,
              extraFields: paramConfig ? JSON.stringify(paramConfig) : undefined
            }
            packageSize && (result.packageSize = packageSize)
            return result
          })
        }
      ]
    }
  }
}

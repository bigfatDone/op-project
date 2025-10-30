interface Commodity {
  commodityId: string
  packageSize?: string
  quantity: number
  no: string
  paramConfig?: {
    activityType?: string
    activityTypeId?: string
    activity?: string
    activityKey?: string
    activityOptions?: { [key: string]: string }
    activityTypeName?: string
  }
}

type CommodityList = Commodity[]

type CommodityItem = Commodity & {
  items?: Commodity[]
  classificationId: string
}
/**
 * 统一选择中获取促销类型下拉列表先要获取需要处理的商品列表，支持单个和数组
 * @param commodity
 * @returns
 */
export function getUnifySelectInventoryActivityCommodityList(commodity: CommodityItem | CommodityItem[]): CommodityList {
  const commodityList: CommodityList = []
  ;(Array.isArray(commodity) ? commodity : [commodity]).forEach((commodity) => {
    if (commodity.items && commodity.items.length) {
      let result = commodity.items
      // 普通商品类型且是套餐的时候
      // 套餐下每个商品都可以独立设置促销类型？
      commodity.classificationId === '8' &&
        (result = result.map((item) => ({
          ...item,
          packageSize: commodity.quantity.toString()
        })))
      commodityList.push(...result)
    } else {
      commodityList.push(commodity)
    }
  })
  return commodityList
}

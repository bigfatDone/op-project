type OrderParam = {
  checkBrand?: unknown
  checkCategory?: unknown
  checkProductChannel?: unknown
  orderCategory?: unknown
  orderType?: unknown
  productType?: unknown
  activityType?: unknown
  leave: string | number
  repeatOrder?: string | number | null
}
/**
 * 获取getUnifySelectInventoryActivityRequestCheckParams方法的部分参数
 * @param param0
 * @param param0.orderParam 传入统一选择的orderParam
 * @returns
 */
export function getUnifySelectInventoryActivityRequestCheckParamsSomeParams({ orderParam }: { orderParam: OrderParam }) {
  const checkBrand = orderParam && orderParam.checkBrand
  const checkCategory = orderParam && orderParam.checkCategory
  const checkProductChannel = orderParam && orderParam.checkProductChannel
  const { orderCategory, orderType, productType, activityType } = orderParam
  const leave = +orderParam.leave
  const repeatOrder = orderParam.repeatOrder === '' || orderParam.repeatOrder == null ? null : +orderParam.repeatOrder
  return {
    checkBrand,
    checkCategory,
    checkProductChannel,
    orderCategory,
    orderType,
    productType,
    activityType,
    leave,
    repeatOrder
  }
}

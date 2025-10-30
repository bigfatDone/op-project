import { reqDelivery } from '@src/request/bsplatform/carrier/delivery/method/post'
import { Inventory } from './getUnifySelectData'
/**
 * 根据 目的地行政编码、始发地行政编，去判断标准品列表中的配送方式是否合规，清空不合规的
 * @param arg
 * @returns
 */
export async function reviseProductsDeliveryMethod<T extends Pick<Inventory, 'paramConfig'>>(arg: {
  /** 目的地行政编码 */
  destinationRegion: string
  /** 始发地行政编码 */
  originRegion: string
  /** 传给标准品选择器的标准品数据 */
  products: Pick<Inventory, 'paramConfig'>[]
}): Promise<T[]> {
  const { destinationRegion, originRegion } = arg
  const deliveryList = await reqDelivery({ destinationRegion, originRegion })
  const checkDeliveryList = getCheckDeliveryList(deliveryList)
  return arg.products.map((product) => {
    if (product.paramConfig && product.paramConfig.deliveryMethod && !checkDeliveryList.includes(product.paramConfig.deliveryMethod)) {
      product.paramConfig.deliveryMethod = ''
    }
    return product as T
  })
}
function getCheckDeliveryList(deliveryList: string[]) {
  return [...deliveryList, '一件代发-配送至经销商', '一件代发-配送至终端']
}
/**
 * 检查标准品中的配送方式是否需要修改
 * @param arg
 */
export async function checkProductsDeliveryMethod(arg: {
  /** 目的地行政编码 */
  destinationRegion: string
  /** 始发地行政编码 */
  originRegion: string
  /** 传给标准品选择器的标准品数据 */
  products: Pick<Inventory, 'paramConfig'>[]
}) {
  const { destinationRegion, originRegion } = arg
  const sliceDestinationRegion = destinationRegion.slice(0, 6) + '000000'
  const deliveryList = await reqDelivery({ destinationRegion: sliceDestinationRegion, originRegion })
  const checkDeliveryList = getCheckDeliveryList(deliveryList)
  return arg.products.some((p) => {
    return p.paramConfig && p.paramConfig.deliveryMethod && !checkDeliveryList.includes(p.paramConfig.deliveryMethod)
  })
}

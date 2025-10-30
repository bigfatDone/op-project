import { postGetAttributeDataList } from '@src/request/bsplatform/attributeDefinition/getAttributeDataList/post'
import { reqDelivery } from '@src/request/bsplatform/carrier/delivery/method/post'

export type UnifySelectInventoryDeliveryMethodsOptions = {
  exclude: boolean
} & (string | { exclude: boolean; value: string })[]
/**
 * 获取标准品配送方式选择项
 * @param param0
 * @param param0.list 额外的配送方式
 * @param param0.records 商品上配送方式可选项，getUnifySelectInventoryDeliveryMethodsRecords的返回
 * @param param0.batchDeliveryMethods 批量配送方式可选项，通过getUnifySelectInventoryDeliveryMethodsBatchDeliveryMethods获取
 * @returns
 */
export function getUnifySelectInventoryDeliveryMethodsOptions({
  list,
  records,
  batchDeliveryMethods
}: {
  list: { value: string }[] | undefined
  records: { value: string }[]
  batchDeliveryMethods?: string[]
}) {
  const ret = (list || [])
    .concat(records)
    .map(({ value }) => value)
    .reduce<UnifySelectInventoryDeliveryMethodsOptions>((options, value) => {
      if (options.exclude) {
        if (value.startsWith('一件代发')) {
          options.push(value)
        }
      } else if (!(options.exclude = value.startsWith('一件代发'))) {
        options.push(value)
      } else {
        options.splice(0, options.length, value)
      }
      return options
    }, [] as unknown as UnifySelectInventoryDeliveryMethodsOptions)
  // 与批量配送方式选项交集
  if (batchDeliveryMethods && batchDeliveryMethods.length) {
    // 一件代发类除外
    return ret.filter((value) => (value as string).startsWith('一件代发') || batchDeliveryMethods.includes(value as string))
  }
  return ret
}
/**
 * 获取标准品配送方式选择项(商品上的配送方式可选项)
 * @param param0
 * @param param0.getAttributeDataList 通过商品id和配送方式属性id获取配送方式的接口
 * @param param0.productId 商品ID
 * @param param0.attributeId 商品配送方式的属性ID
 * @param param0.customOptions 商品attribute下ruleExpression这个json中的customOptions。统一选择中取值逻辑不同
 * @returns
 */
export async function getUnifySelectInventoryDeliveryMethodsRecords({
  getAttributeDataList,
  productId,
  attributeId,
  customOptions
}: {
  getAttributeDataList?: (params: { productId: string; attributeId: string }) => { status: boolean; data: { dataList: { records: { value: string }[] } } }
  productId: string
  attributeId: string
  customOptions: string[]
}) {
  const innerGetAttributeDataList = getAttributeDataList || postGetAttributeDataList
  const { status, data } = await innerGetAttributeDataList({
    productId: productId,
    attributeId: attributeId
  })

  if (status) {
    if (customOptions) {
      return data?.dataList?.records?.filter(({ value }) => customOptions.includes(value))
    } else {
      return data?.dataList?.records
    }
  } else {
    return []
  }
}
/**
 * 通过目的地行政编码获取批量配送方式可选项
 * @param param0
 * @param param0.destinationRegion 目的地行政编码
 * @returns
 */
export async function getUnifySelectInventoryDeliveryMethodsBatchDeliveryMethods({ destinationRegion }: { destinationRegion: string }) {
  const [...data] = await reqDelivery({ destinationRegion })
  if (!data.includes('经销商自提')) {
    data.unshift('经销商自提')
  }
  return data
}

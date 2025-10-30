import { postMatchCheckTypesSingle } from '@src/request/designapi/design/unifiedCheckApi/matchCheckTypesSingle/post'

type Options = {
  brand?: string
  category?: string
  applicableProductChannels?: string[]
  marketClassify?: string
}
/**
 * 统一选择获取 JoinDetailCheckTypes
 * @param param0
 * @param options 来源于统一选择参数 searchOption
 * @param getCheckTypesSingle 请求 designapi/design/unifiedCheckApi/matchCheckTypesSingle
 * @param orgNo 组织Id
 * @returns
 */
export async function getUnifySelectInventoryJoinDetailCheckTypes({
  options,
  getCheckTypesSingle,
  orgNo
}: {
  options: Options
  getCheckTypesSingle?: typeof postMatchCheckTypesSingle
  orgNo: string
}) {
  const { brand, category, applicableProductChannels, marketClassify } = options || {}
  if (brand && category && marketClassify && applicableProductChannels) {
    const innerGetCheckTypesSingle = getCheckTypesSingle || postMatchCheckTypesSingle
    const data = await innerGetCheckTypesSingle({
      checkPoint: 'unified_choice_join_detail',
      orgNo,
      data: [
        {
          brand,
          category,
          marketClassify,
          productChannel: applicableProductChannels && applicableProductChannels[0],
          uniqueId: '1',
          businessType: 'PRODUCT'
        }
      ]
    })
    // 将列表中的每个元素的 checkTypes 属性（假设为数组）进行扁平化处理
    // .flat(2) 方法用于将数组扁平化到最多两个深度，以简化数据结构
    return data.map(({ checkTypes }) => checkTypes).flat(2)
  }
  return []
}

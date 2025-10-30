import { PostRequestCheckByParamsResponse } from '@src/request/universalCheckApi/requestCheckByParams/post'

type DictPromotionTypeItem = {
  label: string
  value: string
}
/**
 * 获取joinDetailCheckResult里面的项
 * @param param0
 * @param taskInfoVOList unifiedcheck/universalCheckApi/requestCheckByParams 接口返回的数据 { data: { taskInfoVOList = [] } = {} }
 * @param commodityId 商品ID
 * @param dictPromotionTypeList 通过ucenterapi/uc/internal/dict/getDict传入{ type: 'ROOT_PromotionType' }获取的数据
 * @returns
 */
export function getUnifySelectInventoryJoinDetailCheckResultItem({
  taskInfoVOList,
  commodityId,
  dictPromotionTypeList
}: {
  taskInfoVOList: NonNullable<NonNullable<PostRequestCheckByParamsResponse['data']>['taskInfoVOList']>
  commodityId: string
  dictPromotionTypeList: DictPromotionTypeItem[]
}) {
  const [taskInfo] = taskInfoVOList
  const { resultDesc } = taskInfo.checkDataResultVO || {}
  if (!resultDesc) return []
  const { activities = {} } = JSON.parse(resultDesc)
  const dictionary = new Map(
    dictPromotionTypeList.map(({ label: activityName, value: activityType }) => [
      activityType,
      {
        activityName,
        activityType,
        field: 'activityType'
      }
    ])
  )
  return (activities as Record<string, Object[] | undefined>)[commodityId]?.map((activity) =>
    typeof activity === 'object' ? Object.assign(activity, { field: 'activityTypeId' }) : dictionary.get(activity)
  )
}

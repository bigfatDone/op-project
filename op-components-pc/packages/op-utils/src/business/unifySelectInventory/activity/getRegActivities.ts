import { postFindActivityRemainAmountListByCustomerId } from '@src/request/designordercenter/activityOrderController/findActivityRemainAmountListByCustomerId/post'
/**
 * 统一选择中获取 RegActivities
 * @param param0
 * @param param0.findActivityRemainAmount 接口 designordercenter/activityOrderController/findActivityRemainAmountListByCustomerId
 * @param param0.orgNo 经销商编号，统一选择中通过 this.org.orgNo 获得
 * @returns
 */
export async function getUnifySelectInventoryRegActivities({
  findActivityRemainAmount,
  orgNo
}: {
  findActivityRemainAmount?: typeof postFindActivityRemainAmountListByCustomerId
  orgNo: string
}) {
  const innerFindActivityRemainAmount = postFindActivityRemainAmountListByCustomerId || findActivityRemainAmount
  const list = await innerFindActivityRemainAmount({
    customerId: orgNo,
    customerType: 0
  })
  return list && new Map(list.map((activity) => [activity.activityId, activity]))
}

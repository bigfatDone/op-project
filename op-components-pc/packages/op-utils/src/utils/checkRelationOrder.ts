import {
  ReqNewGetSpecialPageByConParams,
  ReqNewGetSpecialPageByConResponse,
  reqNewGetSpecialPageByCon
} from '@src/request/designapi/design/salesRendering/newGetSpecialPageByCon/post'

/**
 * 是否满足白名单
 * 支持orgNo、rosterValue作为检查值
 * @deprecated 调得后端接口没有找到，怀疑该方法已经废弃
 * @param arg
 */
export async function checkRelationOrder(arg: {
  relationOrderParanms: Omit<ReqNewGetSpecialPageByConParams, 'pageSize'>
  checkParams: Partial<ReqNewGetSpecialPageByConResponse>
}) {
  const { relationOrderParanms, checkParams } = arg
  const relationOrder = await reqNewGetSpecialPageByCon({
    ...relationOrderParanms,
    pageSize: 500
  })
  const relationOrderList = relationOrder.records
  return relationOrderList.some((r) => {
    let ret = true
    if (checkParams.orgNo) {
      ret = ret && r.orgNo === checkParams.orgNo
    }
    if (checkParams.rosterValue) {
      ret = ret && (r.rosterValue === checkParams.rosterValue || r.rosterValue === 'ALL')
    }
    return ret
  })
}

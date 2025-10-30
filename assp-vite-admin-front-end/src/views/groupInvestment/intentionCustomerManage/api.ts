import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createIntentionCustomerManage(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomer/create').format('json'), params)
}

export async function updateIntentionCustomerManage(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomer/modify').format('json'), params)
}

export async function fetchIntentionCustomerManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('/investment/smartQuery').format('json'), {
    executor: 'potentialCustomerSearchConditionQryExe',
    displays: [
      'channel',
      'intendedBrandCategoryNames',
      'intendedProvince',
      'intendedCity',
      'intendedCounty',
      'customerName',
      'customerMobile',
      'currentProgress',
      'currentBrand',
      'currentCategory',
      'staffName',
      'staffStatus',
      'hasCustomerIntend',
      'hasEarnestMoney',
      'hasMeeting',
      'currentFollowStatus',
      'belongMarketClassifyName',
      'regionName',
      'type',
      'sourceChannel',
      'creator',
      'createDt',
      'id',
    ],
    ...params,
  })
}

export async function deleteIntentionCustomerManage(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomer/delete').format('json'), params)
}

export async function readIntentionCustomerManageDetail(id: string) {
  return await request<any>(ajax().get('/investment/potentialCustomer/detail').format('json'), { id })
}
export async function registerCustomerDelete(id: any) {
  return await request<any>(ajax().post('/investment/registerCustomer/delete').format('json'), { id })
}
export async function potentialCustomerDataRecord(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomerDataRecord/pageFindByCriteria').format('json'), params)
}
export async function processInstanceStop(flowInstanceId: any) {
  return await request<any>(ajax().post(`/workflow/processInstance/stop/${flowInstanceId}`).format('json'), {})
}
export async function potentialCustomerFlowInsModify(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomerFlowIns/modify').format('json'), params)
}
export async function potentialCustomerFlowInsList(params: any) {
  return await request<any>(ajax().get('/investment/potentialCustomerFlowIns/listByPotentialCustomerId').format('json'), params)
}
export async function operateRecordList(params: any) {
  return await request<any>(ajax().post('/investment/operateRecord/pageFindByCriteria').format('json'), params)
}
export async function queryPermissionStatusById(params: any) {
  return await request<any>(ajax().get('/investment/potentialCustomer/queryPermissionStatusById').format('json'), params)
}
export async function potentialCustomerShareLink(params: any) {
  return await request<any>(ajax().post('/investment/potentialCustomer/shareLink').format('json'), params)
}
export async function formConfList(params: any) {
  return await request<any>(ajax().post('/investment/formConf/pageFindByCriteria').format('json'), params)
}

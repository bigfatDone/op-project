import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createAreaAssignManage(params: any) {
  return await request<any>(ajax().post('investment/region/create').format('json'), params)
}

export async function updateAreaAssignManage(params: any) {
  return await request<any>(ajax().post('investment/region/modify').format('json'), params)
}

export async function fetchAreaAssignManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('investment/smartQuery').format('json'), {
    executor: 'regionSearchConditionQryExe',
    displays: [
      'belongMarketClassifyName',
      'name',
      'channel',
      'type',
      'brandCategoryName',
      'province',
      'city',
      'county',
      'marketLevelName',
      'belongLineName',
      'belongClassifySalesName',
      'telephone',
      'netStaffName',
      'netStaffNo',
      'offlineStaffName',
      'offlineStaffNo',
      'status',
      'startDt',
      'endDt',
      'year',
      'creator',
      'createDt',
      'lastUpdator',
      'lastUpdateDt',
      'id',
    ],
    ...params,
  })
}

export async function deleteAreaAssignManage(params: any) {
  return await request<any>(ajax().post('investment/region/delete').format('json'), params)
}

export async function readAreaAssignManageDetail(id: string) {
  return await request<any>(ajax().get('investment/region/detail').format('json'), { id })
}

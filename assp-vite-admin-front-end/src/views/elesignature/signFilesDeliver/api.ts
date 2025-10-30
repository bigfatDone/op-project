import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createSignFilesDeliver(params: any) {
  return await request<any>(ajax().post('comprehensive/common/dataRelease/create').format('json'), params)
}

export async function updateSignFilesDeliver(params: any) {
  return await request<any>(ajax().post('comprehensive/common/dataRelease/update').format('json'), params)
}

export async function fetchSignFilesDeliverRecords(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/common/dataRelease/page').format('json'), params)
}

export async function deleteSignFilesDeliver(params: any) {
  return await request<any>(ajax().get('comprehensive/common/dataRelease/delete').format('json'), params)
}

export async function pubExport(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/report').format('json').setResponseType('blob'), params)
}

export async function statusSignFilesDeliver(params: any) {
  return await request<any>(ajax().post('comprehensive/common/dataRelease/status/switch').format('json'), params)
}

export async function fetchSignFilesDeliverRecordsAuth(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/common/dataRelease/pageByAuth').format('json'), params)
}

export async function getOrgBrandListByOrgId(params: any) {
  return await request<any>(ajax().get('ucenterapi/internal/org/getOrgBrandListByOrgId').format('json'), params)
}

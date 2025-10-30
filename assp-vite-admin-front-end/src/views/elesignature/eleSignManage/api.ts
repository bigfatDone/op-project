import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchEleSignManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/pageFindByCriteria').format('json'), params)
}
export async function fetchEleSignManageRecordsByAuth(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/pageByAuth').format('json'), params)
}

export async function readEleSignManageDetail(id: string) {
  return await request<any>(ajax().get('comprehensive/elec/contract/pub/instance/current/signUrl').format('json'), { id })
}

export async function instanceCount(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/count').format('json'), params)
}

export async function instanceCountByAuth(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/countByAuth').format('json'), params)
}

export async function instanceExport(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/instance/export').format('json').setResponseType('blob'), params)
}

export async function cancelExport(params: any) {
  return await request<any>(
    ajax().post('comprehensive/elec/contract/pub/instance/cancel/export').format('json').setResponseType('blob'),
    params
  )
}

export async function instanceExportByAuth(params: any) {
  return await request<any>(
    ajax().post('comprehensive/elec/contract/pub/instance/exportByAuth').format('json').setResponseType('blob'),
    params
  )
}

export async function instanceUrgeBatch(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/urge/batch').format('json'), params)
}

export async function instanceSignUrl(params: any) {
  return await request<any>(ajax().get('comprehensive/elec/contract/pub/instance/current/signUrl').format('json'), params)
}

export async function orgInstanceSignUrl(params: any) {
  return await request<any>(ajax().get('comprehensive/elec/contract/pub/instance/org/preAndDown').format('json'), params)
}

export async function supplementAttachmentList(params: any) {
  return await request<ListData<any>>(
    ajax().get(`comprehensive/elec/contract/pub/instance/supplementAttachment/list?id=${params.id}`).format('json')
  )
}

export async function instanceCancel(params: any) {
  return await request<any>(ajax().put('comprehensive/elec/contract/pub/instance/cancel').format('json'), params)
}

export async function instanceUrge(params: any) {
  return await request<ListData<any>>(ajax().post(`comprehensive/elec/contract/pub/instance/urge/${params.id}`).format('json'))
}

export async function instanceSignDetail(params: any) {
  return await request<ListData<any>>(ajax().get(`comprehensive/elec/contract/pub/instance/signDetail/${params.id}`).format('json'))
}

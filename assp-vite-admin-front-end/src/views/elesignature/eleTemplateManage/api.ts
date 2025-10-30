import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createEleTemplateManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/create').format('json'), params)
}
export async function modifyEleTemplateManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/modify').format('json'), params)
}

export async function updateEleTemplateManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/publish').format('json'), params)
}

export async function fetchEleTemplateManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/template/pageFindByCriteria').format('json'), params)
}

export async function deleteEleTemplateManage(params: any) {
  return await request<any>(ajax().post(`comprehensive/elec/contract/template/delete?id=${params.id}`).format('json'))
}

export async function readEleTemplateManageDetail(id: string) {
  return await request<any>(ajax().get('comprehensive/elec/contract/template/getById').format('json'), { id })
}

export async function changeStatusEleTemplateManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/changeStatus').format('json'), params)
}

export async function historyListEleTemplateManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/pageHisFindByCriteria').format('json'), params)
}

export async function getSealList(params: any) {
  return await request<any>(ajax().post('comprehensive/common/seal/list').format('json'), params)
}

export async function templatePreview(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/preview').format('json').setResponseType('blob'), params)
}

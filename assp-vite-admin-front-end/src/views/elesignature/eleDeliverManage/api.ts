import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createEleDeliverManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/create').format('json'), params)
}

export async function updateEleDeliverManage(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/publish').format('json'), params)
}

export async function fetchEleDeliverManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/pageFindByCriteria').format('json'), params)
}

export async function deleteEleDeliverManage(params: any) {
  return await request<any>(ajax().post(`comprehensive/elec/contract/pub/delete?id=${params.id}`).format('json'))
}

export async function readEleDeliverManageDetail(id: string) {
  return await request<any>(ajax().get('comprehensive/elec/contract/pub/getById').format('json'), { id })
}

export async function reportPubContract(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/report').format('json').setResponseType('blob'), params)
}

export async function insTemplateExport(params: any) {
  return await request<any>(ajax().get('comprehensive/elec/contract/pub/insTemplateExport').format('json').setResponseType('blob'), params)
}

export async function instanceValidateImport(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/instance/validateImport'), params)
}

export async function investmentValidateImport(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/instance/investment/validateImport'), params)
}

export async function instanceImport(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/instance/import'), params)
}

export async function instancePageFindByCriteria(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/pageFindByCriteria').format('json'), params)
}

export async function instanceCount(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/elec/contract/pub/instance/count').format('json'), params)
}

export async function instanceExportInsData(params: any) {
  return await request<any>(
    ajax().post('comprehensive/elec/contract/pub/instance/exportInsData').format('json').setResponseType('blob'),
    params
  )
}

export async function templatePreview(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/template/preview').format('json').setResponseType('blob'), params)
}

export async function instancePreview(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/instance/preview').format('json').setResponseType('blob'), params)
}

export async function instanceDelete(params: any) {
  return await request<any>(ajax().post(`comprehensive/elec/contract/pub/instance/delete?id=${params.id}`).format('json'))
}

export async function contractPubCreate(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/create').format('json'), params)
}

export async function contractPubModify(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/modify').format('json'), params)
}

export async function contractPubCommit(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/commit').format('json'), params)
}

export async function contractPubCommitInvestment(params: any) {
  return await request<any>(ajax().post('investment/dealer/contract/commit').format('json'), params)
}

export async function contractPubRelaunchUpdate(params: any) {
  return await request<any>(ajax().post('comprehensive/elec/contract/pub/relaunch/update').format('json'), params)
}

export async function getEleFormData(params: any) {
  return await request<any>(ajax().get('workflow/task').format('json'), params)
}

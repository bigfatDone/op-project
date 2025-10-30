import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function updateEleParameterLibraryManage(params: any) {
  return await request<any>(ajax().post('comprehensive/info/template/lib/modify').format('json'), params)
}

export async function fetchEleParameterLibraryManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('comprehensive/info/template/lib/pageFindByCriteria').format('json'), params)
}

export async function readEleParameterLibraryManageDetail(id: string) {
  return await request<any>(ajax().get('comprehensive/info/template/lib/getById').format('json'), { id })
}

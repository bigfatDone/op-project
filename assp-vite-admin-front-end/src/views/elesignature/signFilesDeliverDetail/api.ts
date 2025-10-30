import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchSignFilesDeliverDetailRecords(params: any) {
  return await request<ListData<any>>(ajax().post('workflow/processInstance/v2/pageFindActive').format('json'), params)
}

export async function notAuthExport(params: any) {
  return await request<any>(ajax().post('/workflow/processInstance/v2/notAuth/export').format('json').setResponseType('blob'), params)
}

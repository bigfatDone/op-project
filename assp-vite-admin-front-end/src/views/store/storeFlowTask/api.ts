import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchStoreStoreFlowTaskRecords(params: any) {
  return await request<ListData<any>>(ajax().post('ucenter/api/ucenter/physicalShop/process/pageFindActiveByMongo').format('json'), {
    // executor: '',
    // displays: [],
    ...params,
  })
}

export async function readStoreFlowTaskDetail(id: string) {
  return await request<any>(ajax().get('api/ucenter/processConfig/page').format('json'), { id })
}

export async function exportExcel(data: any) {
  return await request<any>(ajax().post('workflow/processInstance/v2/notAuth/export').setResponseType('blob').format('json'), data)
}

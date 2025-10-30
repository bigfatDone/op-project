import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchStoreStoreFlowConfigRecords(params: any) {
  return await request<ListData<any>>(ajax().post('ucenter/api/ucenter/processConfig/page').format('json'), {
    executor: '',
    displays: [],
    ...params,
  })
}

export async function readStoreFlowConfigDetail(id: string) {
  return await request<any>(ajax().get('api/ucenter/physicalShop/process/pageFindActiveByMongo').format('json'), { id })
}

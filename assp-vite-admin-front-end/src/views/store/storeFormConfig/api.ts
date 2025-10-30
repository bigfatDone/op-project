import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchStoreStoreFormConfigRecords(params: any) {
  return await request<ListData<any>>(ajax().post('ucenter/api/ucenter/shop/baseFormConfig/page').format('json'), {
    executor: '',
    displays: [],
    ...params,
  })
}

export async function readStoreFormConfigDetail(params: any) {
  return await request<any>(ajax().get('ucenter/api/ucenter/shop/baseFormConfig/detail').format('json'), params)
}

export async function StoreBaseFormConfigUpdate(data: any) {
  return await request<any>(ajax().post('ucenter/api/ucenter/shop/baseFormConfig/update').format('json'), data)
}

import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）

export async function fetchMarketSubsidyDetailListRecords(params: any) {
  return await request<ListData<any>>(ajax().post('assp-portal-eureka/assp/subsidiesProject/v1/pageFindActiveByESAndAuth').format('json'), {
    executor: '',
    displays: [],
    ...params,
  })
}

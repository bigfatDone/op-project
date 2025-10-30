import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()
const ajax2 = () => new AjaxConfig().setBaseUrl('http://authcentersit.oppein.com')

// 自行按需替换类型
export async function getRegisterCustomer(params: any) {
  return await request<ListData<any>>(ajax().post('/investment/registerCustomer/pageFindByCriteria').format('json'), params)
}

export async function readCurdDemoDetail(id: string) {
  return await request(ajax().get('/investment/registerCustomer/detail').format('json'), { id })
}

export async function fetchCurdDemoRecords(params: any) {
  return await request<ListData<any>>(ajax2().post('/search/pageFindByCriteria').format('json'), {
    executor: 'foo1',
    displays: [
      'name',
      'appCode',
      'status',
      'createDt',
    ],
    ...params,
  })
}

import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services/types'

const ajax = () => new AjaxConfig()

// 自行按需替换类型

export async function fetchElectronicBookManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('/apply/ebook/pageByAuth').format('json'), params)
}

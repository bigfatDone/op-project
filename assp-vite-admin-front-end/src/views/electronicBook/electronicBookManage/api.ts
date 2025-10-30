import { AjaxConfig, request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services/types'

const ajax = () => new AjaxConfig()

// 自行按需替换类型
export async function createElectronicBookManage(params: any) {
  return await request<any>(ajax().post('/apply/ebook/create').format('json'), params)
}

export async function updateElectronicBookManage(params: any) {
  return await request<any>(ajax().post('/apply/ebook/update').format('json'), params)
}

export async function fetchElectronicBookManageRecords(params: any) {
  return await request<ListData<any>>(ajax().post('/apply/ebook/page').format('json'), params)
}

export async function deleteElectronicBookManage(params: any) {
  return await request<any>(ajax().post('/apply/ebook/delete').format('json'), params)
}

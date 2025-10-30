import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export const getEleClassifyList = (data: any) => {
  return request<ListData<any>>(ajax().post('/comprehensive/info/rela/pageFindByCriteria').format('json'), data)
}
export function getEleClassifyListFormClassify(params?: any) {
  return request<any>(ajax().get('/assp-ssms/authority/getAuthBelongClassifyList').format('json'), params)
}

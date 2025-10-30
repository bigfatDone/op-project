import { AjaxConfig, request } from '@oppein-component-plus/services'
const ajax = () => new AjaxConfig()

export async function getCategoryList(data: any) {
  return await request(ajax().post('/apply/category/listFindByCriteria').format('json'), data)
}

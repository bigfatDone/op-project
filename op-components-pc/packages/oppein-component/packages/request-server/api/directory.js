import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

export const getListByTreeByParentId = (params) => {
  return request(ajax().get('/bsplatform/catalog/listByTreeByParentId'), params)
}

export const catalogDetail = ({ id }) => {
  return request(ajax().get(`/bsplatform/catalog/${id}/detail`))
}

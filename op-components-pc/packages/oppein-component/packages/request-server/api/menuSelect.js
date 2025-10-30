import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

// 分页查询商品
export const getCommodityPages = (params) => {
  return request(ajax().post('/bsplatform/commodity/pageCriteriaQuery'), params)
}

// 归属组织
export const getDepartmentListByConToPost = (params) => {
  return request(ajax().post('/ucenterapi/internal/department/getDepartmentListByConToPost'), params)
}

// 创建目录
export const catalogCreate = (params) => {
  return request(ajax().post('/bsplatform/catalog/create'), params)
}

// 查询目录详情
export const catalogDetail = ({ id }) => {
  return request(ajax().get(`/bsplatform/catalog/${id}/detail`))
}

// 删除目录
export const catalogDelete = ({ id }) => {
  return request(ajax().delete(`/bsplatform/catalog/${id}/delete`))
}

// 查询目录树
export const catalogTree = (params) => {
  return request(ajax().get('/bsplatform/catalog/listByTreeByParentId'), params)
}

// 更新目录
export const catalogModify = (params) => {
  return request(ajax().post('/bsplatform/catalog/modify'), params)
}

// 适用系统
export const getApplicableSystem = (params) => {
  return request(ajax().get('/bsplatform/app/listAll'), params)
}

// 分页查询标签列表
export const pageTagConfigQuery = (params) => {
  return request(ajax().post('/bsplatform/tag/pageCriteriaQuery'), params)
}

// 已选标签
export const querySelectedTagSet = (params) => {
  return request(ajax().post('/bsplatform/tagObject/querySelectedTagSet'), params)
}

// 批量打标签
export const batchTagging = (params) => {
  return request(ajax().post('/bsplatform/tagObject/batchTagging'), params)
}

// 获取oss临时授权口令
export const getOssToken = (params) => {
  return request(ajax().get('/attachment/attachment/ossToken'), params)
}

// 获取oss全局唯一Id
export const getGlobalId = (params) => {
  return request(ajax().get('/unified-numbering/global/id'), params)
}

// 分页查询标签值
export const batchTagPage = (params) => {
  return request(ajax().post('/bsplatform/tag/value/pageCriteriaQuery'), params)
}

// 适用业务对象类型列表
export const getUniqueKeyTypeList = (params) => {
  return request(ajax().get('/bsplatform/tag/businessType/list'), params)
}

import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

//  项目管理列表
export const GET_SEARCH_PROJECT_LIST = ajax().post('/search/project/pageFindByCriteria')
//  项目创建
export const ADD_SEARCH_PROJECT = ajax().post('/search/project')
//  项目删除
export const DELETED_SEARCH_PROJECT = ajax().post('/search/project/delete')

export default {
  getSearchProjectList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SEARCH_PROJECT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addSearchProject(params) {
    return new Promise((resolve, reject) => {
      request(ADD_SEARCH_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deletedSearchProject(params) {
    return new Promise((resolve, reject) => {
      request(DELETED_SEARCH_PROJECT, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}

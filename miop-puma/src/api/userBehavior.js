import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const GET_COLLECT_LIST = ajax().post('/behaviorcenter/userFavorites/pageCriteriaQuery')
const GET_BEHAVIOR_LIST = ajax().post('/behaviorcenter/behavior/pageCriteriaQuery')
const CREATE_BEHAVIOR = ajax().post('/behaviorcenter/behavior/create')
const UPDATE_BEHAVIOR = ajax().post('/behaviorcenter/behavior/modify')
const BEHAVIOR_ERROR_LOG = ajax().post('/behaviorcenter/behavior/errorDataLog/pageCriteriaQuery')

export default {
  pageFindCollectList(params) {
    return new Promise((resolve, reject) => {
      request(GET_COLLECT_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  pageFindBehaviorList(params) {
    return new Promise((resolve, reject) => {
      request(GET_BEHAVIOR_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  createBehavior(params) {
    return new Promise((resolve, reject) => {
      request(CREATE_BEHAVIOR, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  updateBehavior(params) {
    return new Promise((resolve, reject) => {
      request(UPDATE_BEHAVIOR, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getBehaviorErrorLog(params) {
    return new Promise((resolve, reject) => {
      request(BEHAVIOR_ERROR_LOG, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}

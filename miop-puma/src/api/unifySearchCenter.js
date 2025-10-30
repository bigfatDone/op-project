import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

//  sql列表
export const GET_SQL_LIST = ajax().post('/apiplatform/sqlHome/select')
const ADD_SQL_TEMPLATE = ajax().post('/apiplatform/sqlHome/save')

const MODIFY_SQL_TEMPLATE = ajax().put('/apiplatform/sqlHome/update')

const DELETE_SQL_TEMPLATE = ajax().delete('/apiplatform/sqlHome/:id/delete')

const GET_LOGS_FROM_TEMPLATE = ajax().post('/apiplatform/sqlHome/selectLogs')
export default {
  getSqlList(params) {
    return new Promise((resolve, reject) => {
      request(GET_SQL_LIST, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  addSqlTemplate(params) {
    return new Promise((resolve, reject) => {
      request(ADD_SQL_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  modifySqlTemplate(params) {
    return new Promise((resolve, reject) => {
      request(MODIFY_SQL_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  deleteSqlTemplate(params) {
    return new Promise((resolve, reject) => {
      request(DELETE_SQL_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
  getLogsFromTemplate(params) {
    return new Promise((resolve, reject) => {
      request(GET_LOGS_FROM_TEMPLATE, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject(res)
        }
      })
    })
  },
}

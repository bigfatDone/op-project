import Ajax from '@/request/convertors/ajax-config'
import { request } from '@/request'
const ajax = config => new Ajax(config)
const USER_LIST_BY_CON_TO_POST = ajax().post('/ucenterapi/internal/account/selectAccountListByIdList')
const ORGANIZATIONAL_STRUCTURE_LIST = ajax().post('/ucenterapi/internal/org/getOrganizationalStructureList')
const PLATFORM_LIST_TO_USER = ajax().get('/ucenter/api/ucenter/dictConfigure/getDictPowerPlatformListToUser.json')
const GET_DIC_BY_TYPE = ajax().post('/ucenter/api/ucenter/dict/getDictMapByTypeList')
export default {
  // 用户
  getUserPageListByConToPost(params) {
    return new Promise(resolve => {
      request(USER_LIST_BY_CON_TO_POST, params)
        .then(res => {
          if (res.status) {
            resolve(res.data)
          } else {
            resolve(false)
          }
        })
        .catch(() => resolve(false))
    })
  },
  // 组织架构
  getOrganizationalStructureList(params) {
    return new Promise(resolve => {
      request(ORGANIZATIONAL_STRUCTURE_LIST, params)
        .then(res => {
          if (res.status) {
            resolve(res.data)
          } else {
            resolve(false)
          }
        })
        .catch(() => resolve(false))
    })
  },
  getDitByDitTypes(params) {
    return new Promise(resolve => {
      request(GET_DIC_BY_TYPE, params)
        .then(res => {
          if (res.status) {
            resolve(res.data)
          } else {
            resolve(false)
          }
        })
        .catch(() => resolve(false))
    })
  },
  getDictPowerPlatformListToUser() {
    return request(PLATFORM_LIST_TO_USER)
  },
}

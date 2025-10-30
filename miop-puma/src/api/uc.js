import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const GET_CURRENT_USER = ajax().get('/ucenterapi/uc/internal/common/getCurrentUser')
const GET_UC_DIC = ajax().post('/ucenterapi/internal/dict/getDictListByConToPost')
const USER_MENU_LIST = ajax().get('/ucenterapi/uc/internal/common/getUserMenuListByUserId')
const GET_FIND_REGIONS = ajax().get('/production-order/engineering/cache/findRegions')
const SET_USER_LOGOUT = ajax().get('/oauth/logout')
// 获取门店列表
const GET_ORG_LIST = ajax().post('/ucenterapi/internal/org/getOrganizationalStructureList')
export default {
  // 获取uc用户权限信息
  loadCurrentUser(params) {
    return new Promise((resolve, reject) => {
      request(GET_CURRENT_USER, params).then((res) => {
        if (res.status) {
          resolve(res.data)
        } else {
          reject()
        }
      })
    })
  },
  // 获取uc字典
  getDicfromUc(params) {
    return new Promise((resolve) => {
      request(GET_UC_DIC, params).then((res) => {
        resolve(res.data)
      })
    })
  },
  // 获取uc用户权限信息（权限树，包括菜单和按钮权限）
  getUserMenuListByUserId(params) {
    return new Promise((resolve) => {
      request(USER_MENU_LIST, params).then((res) => {
        resolve(res.data)
      })
    })
  },
  // 获取区域数据
  findRegions(params) {
    return new Promise((resolve, reject) => {
      request(GET_FIND_REGIONS, params).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
  // 获取门店列表
  getOrganizationalStructureList(params) {
    return new Promise((resolve, reject) => {
      request(GET_ORG_LIST, params).then((res) => {
        if (res.status) {
          resolve(res)
        } else {
          reject(res)
        }
      })
    })
  },
  // uc用户退出登录
  setUserLogout(params) {
    return new Promise((resolve) => {
      request(SET_USER_LOGOUT, params).then((res) => {
        resolve(res.data)
      })
    })
  },
}

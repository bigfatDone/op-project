// JS验签接口
import Ajax from '../services/convertors/ajax-config'
import { request } from '../index'
const ajax = (config) => new Ajax(config)

const SEND_VERIFY_CODE = ajax().get('/oauth/sendVerifyCode')
const IDENTITY_PROXY_LOGIN = ajax().post('/oauth/identityProxy/login').format('url')
const IDENTITY_USER = ajax().post('/consumerservice/identityUser/pageFindByCriteria')
const CREATE_IDENTITY_USER = ajax().post('/consumerservice/identityUser/create')

export const sendVerifyCode = (params) => {
  return new Promise((resolve, reject) => {
    request(SEND_VERIFY_CODE, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

export const identityProxyLogin = (params) => {
  return new Promise((resolve, reject) => {
    request(IDENTITY_PROXY_LOGIN, {
      userQsStringufy: true,
      ...params
    }).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
export const getIdentityUserList = (params) => {
  return new Promise((resolve, reject) => {
    request(IDENTITY_USER, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}
export const addIdentityUserList = (params) => {
  return new Promise((resolve, reject) => {
    request(CREATE_IDENTITY_USER, params).then((res) => {
      if (res.status) {
        resolve(res)
      } else {
        reject(res)
      }
    })
  })
}

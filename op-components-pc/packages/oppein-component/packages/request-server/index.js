/**
 * 异步接口调用，与同步接口调用
 */

import { Axios, AxiosWebApi } from './services/axios'
import baseUrlInst from './services/baseUrl'
const PLUGIN_SUB_ADDCODE = '__PLUGIN_SUB_APPCODE__'
const initAppCode = (subAppCode) => {
  sessionStorage.setItem(PLUGIN_SUB_ADDCODE, subAppCode)
}
const getAppCode = () => {
  const subAppCode = sessionStorage.getItem(PLUGIN_SUB_ADDCODE)
  const appCode = subAppCode.slice(0, 4)
  return {
    subAppCode,
    appCode
  }
}
/**
 * 异步请求获取cms接口
 * @param api
 * @param data
 * @returns {Promise<any>}
 */
const request = (api, data) =>
  new Promise((resolve, reject) => {
    const params = api.setData(data)
    params.baseURL = baseUrlInst.getBaseUrl().apigateway
    Axios(params)
      .then((result) => {
        resolve(result.data)
      })
      .catch((error) => {
        if (!error.response) {
          return
        }
        reject(error)
      })
  })

/**
 * 同步请求
 * @param api
 * @param data
 * @returns {Promise<*>}
 */
const asyncRequest = async (api, data) => {
  try {
    const params = api.setData(data)
    params.baseURL = baseUrlInst.getBaseUrl().apigateway
    return await Axios(params)
  } catch (error) {
    return Promise.reject(error)
  }
}

const reqWebApi = (url, method, data) => {
  new Promise((resolve, reject) => {
    const _methods = method.toLocaleLowerCase()
    const _params = {
      url: url,
      method: _methods,
      baseURL: baseUrlInst.getBaseUrl().apigateway
    }
    if (_methods === 'get') {
      _params.params = data
    } else if (_methods === 'post') {
      _params.data = data
    }
    AxiosWebApi(_params)
      .then((result) => {
        resolve(result.data)
      })
      .catch((error) => {
        if (!error.response) {
          return
        }
        reject(error)
      })
  })
}
const requestServer = {
  baseUrlInst,
  request,
  reqWebApi,
  asyncRequest,
  initAppCode,
  getAppCode
}
export { baseUrlInst, request, reqWebApi, asyncRequest, initAppCode, getAppCode }
export default requestServer

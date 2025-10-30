/**
 * 异步接口调用，与同步接口调用
 */

import { Axios, AxiosWebApi } from './axios'
import baseUrlInst from '@/request/baseURL'
import Ajax from '@/request/convertors/ajax-config'
/**
 * 异步请求获取cms接口
 * @param api
 * @param data
 * @returns {Promise<any>}
 */
export const request = (api, data) =>
  new Promise((resolve, reject) => {
    const params = api.setData(data)
    params.baseURL = baseUrlInst.getBaseUrl().apigateway
    Axios(params)
      .then(result => {
        resolve(result.data)
      })
      .catch(error => {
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
export const asyncRequest = async (api, data) => {
  try {
    return await Axios(api.setData(data))
  } catch (error) {
    return Promise.reject(error)
  }
}

export const reqWebApi = (url, method, data) => {
  new Promise((resolve, reject) => {
    const _methods = method.toLocaleLowerCase()
    const _params = {
      url: url,
      method: _methods,
      baseURL: BASE_URL.apigateway,
    }
    if (_methods === 'get') {
      _params.params = data
    } else if (_methods === 'post') {
      _params.data = data
    }
    AxiosWebApi(_params)
      .then(result => {
        resolve(result.data)
      })
      .catch(error => {
        if (!error.response) {
          return
        }
        reject(error)
      })
  })
}

/**
 * @deprecated It will be deleted in future
 * @method _ajax
 * */
export const _ajax = (path, data, type) => {
  const ajax = config => new Ajax(config)
  const url = typeof path === 'string' ? path : path.pathname
  let api = 'get'
  if (type === 'post') {
    api = ajax().post(url)
  }
  if (type === 'get') {
    api = ajax().get(url)
  }
  const params = api.setData(data)
  if (typeof path !== 'string') {
    params.baseURL = path.origin
  }
  return Axios(params)
    .then(result => result.data)
    .catch(error => error)
}
/**
 * @deprecated It will be deleted in future
 * @method __POST
 * */
export const __POST = (path, data) => _ajax(path, data, 'post')
/**
 * @deprecated It will be deleted in future
 * @method __GET
 * */
export const __GET = (path, data) => _ajax(path, data, 'get')

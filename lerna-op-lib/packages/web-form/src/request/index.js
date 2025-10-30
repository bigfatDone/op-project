/**
 * 异步接口调用，与同步接口调用
 */

import { Axios, AxiosWebApi } from './axios'
import baseUrlInst from '@/request/baseURL'
/**
 * 异步请求
 * @param api
 * @param data
 * @returns {Promise<any>}
 */
export const request = (api, data, query) =>
  new Promise((resolve, reject) => {
    const params = api.setData(data).setParams(query)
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

export const reqWebApi = (url, method, data, headers) => {
  return new Promise((resolve, reject) => {
    const _methods = method.toLocaleLowerCase()
    const _params = {
      url: url,
      method: _methods,
      baseURL: baseUrlInst.getBaseUrl().apigateway,
    }
    if (headers) {
      _params.headers = headers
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

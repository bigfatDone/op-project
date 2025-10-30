/**
 * 异步接口调用，与同步接口调用
 */

import { Axios, AxiosWebApi } from './https/axios'
import baseUrlInst from './https/baseUrl'
import type { BaseResponse } from './types'
import * as API from './api/index'
import AjaxConfig from './https/convertors/ajax-config'

export * from './types'

type APIType = typeof API

const PLUGIN_SUB_APPCODE = '__PLUGIN_SUB_APPCODE__'
export function initAppCode(subAppCode: string,
) {
  sessionStorage.setItem(PLUGIN_SUB_APPCODE, subAppCode)
}
export function getAppCode() {
  const subAppCode = sessionStorage.getItem(PLUGIN_SUB_APPCODE) as string
  const appCode = subAppCode.slice(0, 4)
  return {
    subAppCode,
    appCode,
  }
}
/**
 * 请求接口
 * @param api
 * @param data
 */
export function request<T, K extends Record<string, any> = Record<string, any>>(api: keyof APIType, data?: K): Promise<BaseResponse<T>>
export function request<T, K extends Record<string, any> = Record<string, any>>(api: AjaxConfig, data?: K): Promise<BaseResponse<T>>
export function request<T, K extends Record<string, any> = Record<string, any>>(api: AjaxConfig | keyof APIType, data?: K): Promise<BaseResponse<T>> {
  return new Promise((resolve, reject) => {
    let ajaxParams
    if (typeof api === 'string') {
      ajaxParams = API[api].setData(data)
    }
    else {
      ajaxParams = api.setData(data)
    }
    const baseURL = baseUrlInst.getBaseUrl().apigateway
    if (!ajaxParams.baseURL) {
      ajaxParams.baseURL = baseURL
    }
    const params = {
      ...ajaxParams,
    }
    Axios.request({
      ...params,
    })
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

/**
 * 同步请求
 * @param api
 * @param data
 */

export async function asyncRequest<T, K extends Record<string, any> = Record<string, any>>(api: AjaxConfig, data?: K): Promise<BaseResponse<T>>
export async function asyncRequest<T, K extends Record<string, any> = Record<string, any>>(api: keyof APIType, data?: K): Promise<BaseResponse<T>>
export async function asyncRequest<T, K extends Record<string, any> = Record<string, any>>(api: AjaxConfig | keyof APIType, data?: K): Promise<BaseResponse<T>> {
  try {
    let ajaxParams
    if (typeof api === 'string') {
      ajaxParams = API[api].setData(data)
    }
    else {
      ajaxParams = api.setData(data)
    }
    const baseURL = baseUrlInst.getBaseUrl().apigateway
    if (!ajaxParams.baseURL) {
      ajaxParams.baseURL = baseURL
    }
    const params = {
      ...ajaxParams,
    }
    return await Axios.request({
      ...params,
    })
  }
  catch (error) {
    return Promise.reject(error)
  }
}

/**
 * 请求外部接口
 * @param url
 * @param method
 * @param data
 */
export async function reqWebApi<T>(url: string, method: 'POST' | 'GET', data: any): Promise<T> {
  try {
    const _methods = method.toLocaleLowerCase()
    const _params: any = {
      url,
      method: _methods,
      baseURL: baseUrlInst.getBaseUrl().apigateway,
    }
    if (_methods === 'get') {
      _params.params = data
    }
    else if (_methods === 'post') {
      _params.data = data
    }
    const result = await AxiosWebApi(_params)
    return result.data
  }
  catch (error: any) {
    if (!error.response) {
      Promise.reject(error)
    }
    throw error
  }
}

/**
 *
 * @param env 环境变量 sit uat ver pro
 * @param subAppCode  子应用码 例如：'ASSPPC001'
 */
export function initServices(env: 'sit' | 'uat' | 'ver' | 'pro', subAppCode: string, interceptors?: { request?: any[], response?: any[] }) {
  if (interceptors?.request) {
    Axios.interceptors.request.use(...interceptors.request)
  }
  if (interceptors?.response) {
    Axios.interceptors.response.use(...interceptors.response)
  }
  initAppCode(subAppCode)
  baseUrlInst.init(env)
}
export {
  baseUrlInst,
  AjaxConfig,
}

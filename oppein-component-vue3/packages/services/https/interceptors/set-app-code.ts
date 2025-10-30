/**
 * 设置appCode
 */
import type { AxiosRequestHeaders, InternalAxiosRequestConfig } from 'axios'

let cacheSubAppCode: string = ''
export default [
  (config: InternalAxiosRequestConfig<any>) => {
    let _subAppCode: string = ''
    if (cacheSubAppCode) {
      _subAppCode = cacheSubAppCode
    }
    else {
      _subAppCode = cacheSubAppCode = sessionStorage.getItem('__PLUGIN_SUB_APPCODE__') as string
    }
    if (!config.headers) {
      config.headers = {} as AxiosRequestHeaders
    }
    if (_subAppCode) {
      config.headers.AppCode = _subAppCode.slice(0, 4)
      config.headers.SubAppCode = _subAppCode
    }
    return config
  },
  (error: any) => Promise.reject(error),
]

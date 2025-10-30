import { instance } from './axios'
import { AxiosRequestConfig } from 'axios'
import CURRENT_ENV_PATH from './baseUrl'

import { ResData } from './result'
const request = <T = any>(
  config: AxiosRequestConfig | string,
  options?: AxiosRequestConfig
): Promise<T> => {
  if (typeof config === 'string') {
    config = parseUrl(config)
    if (!options) {
      return instance.request<T, T>({
        url: config,
      })
    } else {
      return instance.request<T, T>({
        url: config,
        ...options,
      })
    }
  } else {
    if (typeof config.url === 'string') config.url = parseUrl(config.url)
    if (options) {
      return instance.request<T, T>({ ...config, ...options })
    }
    return instance.request<T, T>(config)
  }
}
const parseUrl = (url: string) => {
  if (url === '') return url
  const reg = /^(\$\{(\w+)\})\/.*$/
  const match = reg.exec(url)
  if (match != null) {
    const name = match[2],
      mc = match[1],
      val = CURRENT_ENV_PATH[name]
    if (val) return url.replace(mc, val)
  }
  return url
}
export function get<T = any>(
  url: string,
  params: any,
  options?: AxiosRequestConfig
): Promise<ResData<T>> {
  return new Promise((resolve, reject) => {
    request({ url, params, method: 'GET' }, options)
      .then(result => {
        resolve(result.data)
      })
      .catch(err => {
        reject(err)
      })
  })
}

export function post<T = any>(
  url: string,
  data: any,
  options?: AxiosRequestConfig
): Promise<ResData<T>> {
  return new Promise((resolve, reject) => {
    return request({ url, data, method: 'POST' }, options)
      .then(result => {
        resolve(result?.data ?? result)
      })
      .catch(err => {
        reject(err)
      })
  })
}

export function req<T = any>(
  method: string,
  url: string,
  data: any,
  options?: AxiosRequestConfig
): Promise<T> {
  return new Promise((resolve, reject) => {
    return request({ url, data, method: method }, options)
      .then(result => {
        resolve(result.data)
      })
      .catch(err => {
        reject(err)
      })
  })
}

export default request

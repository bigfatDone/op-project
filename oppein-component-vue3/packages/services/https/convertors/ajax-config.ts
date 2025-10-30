import type { ResponseType } from 'axios'
import type { Key } from 'path-to-regexp'
import { compile, pathToRegexp } from 'path-to-regexp'
import type { CacheProperties } from 'axios-cache-interceptor'
import * as contentType from './content-type.ts'

function checkRESTfullApi(regexpArr: Key[], url: string) {
  pathToRegexp(url, regexpArr)

  return regexpArr.length > 0
}

function checkRESTfullParams(params: Key[], data: Record<string, any>) {
  const used: (string | number)[] = []
  if (Object.keys(data).length === 0) {
    return used
  }
  params.forEach((item) => {
    if (data[item.name])
      used.push(item.name)
  })
  return used
}

function handleRESTfullData(urlParams: (string | number)[], data: Record<string, any>) {
  urlParams.forEach((item) => {
    delete data[item]
  })

  return data
}

/**
 * 代表 AJAX 请求的配置参数。
 *
 * @class AjaxConfig
 *
 * @property {string} originUrl - 原始请求 URL。
 * @property {string} [url] - 请求的 URL，可能会在请求过程中被修改。
 * @property {'get' | 'post' | 'put'} [method] - HTTP 请求方法。
 * @property {Record<string, any>} [params] - URL 参数对象。
 * @property {Record<string, any>} [data] - 请求体数据。
 * @property {number} [retry] - 请求失败后的重试次数。
 * @property {number} [retryDelay] - 重试请求之间的延迟时间（毫秒）。
 * @property {boolean} [cache] - 是否缓存接口数据。
 * @property {any[]} [transformRequest] - 请求数据转换函数数组。
 * @property {ResponseType} [responseType] - 响应数据类型。
 *
 * @constructor
 */
class AjaxConfig {
  id?: string
  baseURL?: string
  originUrl: string = ''
  url?: string
  method?: 'get' | 'post' | 'put'
  params?: Record<string, any>
  data?: Record<string, any>
  retry?: number
  retryDelay?: number
  cache?: false | Partial<CacheProperties<any, Record<string, any>>> | undefined
  transformRequest: any[] | undefined = []
  responseType?: ResponseType

  constructor() {
    this.cache = false
  }

  /**
   * 用于修改请求的基础 URL。
   * @param url
   * @returns
   */
  setBaseUrl(url: string) {
    this.baseURL = url
    return this
  }

  /**
   * 设置请求失败后的重试次数。
   * @param count 重试次数
   * @param delay 重试延迟
   * @returns {this} 返回当前实例。
   */
  setRetry(count: number, delay?: number) {
    this.retry = count
    if (delay) {
      this.retryDelay = delay
    }
    return this
  }

  setCache(config?: false | Partial<CacheProperties<any, Record<string, any>>>, id?: string) {
    if (id) {
      this.id = id
    }
    this.cache = config
    return this
  }

  /**
   * 设置get请求
   * @param url 请求地址, 支持 RESTful API。例如: /api/user/:id，其中 :id 为参数，当setData({ id: 1 }) 时，:id 会被替换为 1
   * @returns {this} 返回当前实例
   */
  get(url: string) {
    this.url = url
    this.originUrl = url
    this.method = 'get'
    return this
  }

  /**
   * 设置post请求
   * @param url 请求地址, 支持 RESTful API。例如: /api/user/:id，其中 :id 为参数，当setData({ id: 1 }) 时，:id 会被替换为 1
   * @returns {this} 返回当前实例
   */
  post(url: string) {
    this.url = url
    this.originUrl = url
    this.method = 'post'
    return this
  }

  put(url: string) {
    this.url = url
    this.originUrl = url
    this.method = 'put'
    return this
  }

  /**
   * 设置响应数据类型
   * @param type  响应数据类型
   * @returns {this} 返回当前实例
   */
  setResponseType(type: ResponseType) {
    this.responseType = type
    return this
  }

  /**
   * 设置请求数据格式
   * @param type 数据格式
   * @returns {this} 返回当前实例
   */
  format(type: 'json' | 'url' | 'form') {
    if (!contentType[type]) {
      console.warn(`[services format: contentType]: ${type} is undefined`)
    }
    this.transformRequest = [contentType[type]]

    return this
  }

  /**
   *  设置请求数据
   * @param data 请求数据
   * @returns {this} 返回当前实例
   */
  setData(data?: Record<string, any>) {
    if (!data) {
      return this
    }

    let newData = data
    // handle RESTfull api
    const RESTfullParams: Key[] = []
    if (checkRESTfullApi(RESTfullParams, this.originUrl)) {
      const arr = checkRESTfullParams(RESTfullParams, data)
      if (arr.length > 0) {
        const toPath = compile(this.originUrl)
        const RESTfulUrl = toPath(data)

        const newValue = handleRESTfullData(arr, data)

        this.url = RESTfulUrl
        newData = newValue
      }
    }

    if (this.method === 'get') {
      this.params = newData
    }
    else {
      this.data = newData
    }

    return this
  }
}

export default AjaxConfig

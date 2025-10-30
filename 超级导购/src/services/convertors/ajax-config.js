import * as contentType from './content-type'
import vue from 'vue'

/*
 *  react axios configs
 */
class AjaxConfig {
  constructor(config) {
    Object.assign(this, config)
  }

  /**
   * @param {any} value
   */
  set _url(value) {
    this.originUrl = value
    this.url = value
  }

  get(url) {
    this._url = url
    this.method = 'get'
    return this
  }

  delete(url) {
    this._url = url
    this.method = 'delete'
    return this
  }

  head(url) {
    this._url = url
    this.method = 'head'
    return this
  }

  options(url) {
    this._url = url
    this.method = 'options'
    return this
  }

  post(url) {
    this._url = url
    this.method = 'post'
    return this
  }

  put(url) {
    this._url = url
    this.method = 'put'
    return this
  }

  patch(url) {
    this._url = url
    this.method = 'patch'
    return this
  }

  setResponseType(type) {
    this.responseType = type

    return this
  }

  format(type) {
    if (!contentType[type]) {
      vue.util.warn(`[services format: contentType]: ${type} is undefined`)
    }
    this.transformRequest = [contentType[type]]

    return this
  }

  setPort(port) {
    this.baseURL = `${this.baseURL}:${port}`
    return this
  }

  setBase(url) {
    // 传参要带入端口号
    this.baseURL = url
    return this
  }

  setApiName(name) {
    this.apiName = name
    return this
  }

  setData(data) {
    if (this.method === 'get') {
      this.params = data
    } else {
      this.data = data
    }

    return this
  }

  setHeaders(data) {
    this.header = data
    return this
  }

  setOptions(data) {
    this.options = data
    return this
  }
}

export default AjaxConfig

import { getQueryObject } from '@/helper/url'
import { getCookie } from '@/helper/cookieExpand'
import { isMiniProgram } from '@/helper/env'
const storege = window.sessionStorage
export function cacheToken(token) {
  if (token) {
    storege.setItem('Oauth2-AccessToken', token)
  }
  const _token = token || getQueryObject().token || getCookie('Oauth2-AccessToken')
  if (!storege.getItem('Oauth2-AccessToken') && _token) {
    storege.setItem('Oauth2-AccessToken', _token)
  }
}
export function getToken() {
  return getCookie('Oauth2-AccessToken') || getQueryObject().token || storege.getItem('Oauth2-AccessToken')
}

export function removeCacheToken() {
  storege.removeItem('Oauth2-AccessToken')
}
/**
 * @description 区分有无事件监听来判断：立即处理还是发射事件
 * arguments[0] 事件名
 * arguments[1...] 任意参数
 * */
export function hasHandleToEmit() {
  if (typeof arguments[0] !== 'string') throw Error('事件名称必须为字符串！')
  if (this.$listeners[arguments[0]]) {
    this.$emit(...arguments)
    return true
  }
  return false
}

/**
 * @description 区分有无事件监听来判断消息提示弹出还是发射事件，消息提示忽略3后的参数
 * arguments[0] 事件名
 * arguments[1] 消息类型
 * arguments[2] 消息
 * arguments[3...] 任意参数
 * */
export function doHandleToEmitOrToast() {
  if (typeof arguments[0] !== 'string') throw Error('事件名称必须为字符串！')
  if (this.$listeners[arguments[0]]) {
    // 去除消息类型标识，默认第二个参数为消息类型
    let args = Array.prototype.filter.call(arguments, (_, index) => index !== 1)
    this.$emit(...args)
  } else {
    this.$message[arguments[1]](arguments[2])
  }
}

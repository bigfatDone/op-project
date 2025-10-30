/**
 * 缓存封装处理
 */
import { isObject, isArray } from '@/utils/tools.js'
class Storage {
  /**
   * 从缓存中获取所指定的值
   * @param {String} key 名称
   * @param {Boolean} serialize 是否对取得结果进行序列化，默认是
   * @param {Boolean} removeAfterGeted 取得后是否立即移除
   */
  getItem(key, serialize = true, removeAfterGeted = false) {
    let result = uni.getStorageSync(key)
    if (removeAfterGeted) {
      Storage.removeItem(key)
    }

    if (result) {
      if (serialize) {
        try {
          result = JSON.parse(result)
        } catch (e) {}
      }
      return result
    }

    return null
  }

  /**
   * 将值存入缓存
   * @param {String} key 名称
   * @param {Object | String} value 值
   */
  setItem(key, value) {
    if (isObject(value) || isArray(value)) {
      value = JSON.stringify(value)
    }

    uni.setStorageSync(key, value)
  }

  /**
   * 从缓存中移除某个指定的值
   * localStorage, sessionStorage
   * @param {String} key 名称
   */
  removeItem(key) {
    uni.removeStorageSync(key)
  }

  /**
   * 清理本地数据缓存
   */
  clear() {
    uni.clearStorageSync()
  }
}

export default new Storage()

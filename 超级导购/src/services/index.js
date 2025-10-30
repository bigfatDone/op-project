/**
 * 异步接口调用，与同步接口调用
 */

import { deepClone } from '@/utils/tools'
import ajax from './ajax'

const noData = {
  status: false,
  data: null,
  message: ''
}

/**
 * 异步请求
 * @param api
 * @param data
 * @param options
 * @returns {Promise<any>}
 */
export const request = (api, data, options) =>
  new Promise((resolve, reject) => {
    const _data = deepClone(data)
    ajax(api, _data, options)
      .then((result) => {
        resolve(result?.data || noData)
      })
      .catch((error) => {
        if (!error.response) {
          return resolve(noData)
        }
        resolve({
          ...noData,
          ...error
        })
      })
  })

/**
 * 同步请求
 * @param api
 * @param data
 * @returns {Promise<*>}
 */
export const asyncRequest = async (api, data, options) => {
  try {
    const _data = deepClone(data)
    return await ajax(api, _data, options)
  } catch (error) {
    console.error(error)
    return {
      ...noData,
      ...error
    }
  }
}

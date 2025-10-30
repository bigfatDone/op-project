/**
 * 异步接口调用，与同步接口调用
 */

import { Axios } from './axios'
/**
 * 异步请求获取cms接口
 * @param api
 * @param data
 * @returns {Promise<any>}
 */
export const request = (api, data) =>
  new Promise((resolve, reject) => {
    Axios(api.setData(data))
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

import Ajax from '@/services/convertors/ajax-config'
import { request } from '@/services/index'
const ajax = (config) => new Ajax(config)

const getData = (url, type, params) => {
  let ajaxUrl = ajax()[type](url)
  return new Promise((resolve, reject) => {
    request(ajaxUrl, params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}

export const importBlobData = (url, type, params) => {
  let ajaxUrl = ajax().format('form')[type](url)
  return new Promise((resolve, reject) => {
    request(ajaxUrl, params).then((res) => {
      if (res.status) {
        resolve(res.data)
      } else {
        reject(res)
      }
    })
  })
}

export const getBlobData = (url, type, params) => {
  let ajaxUrl = ajax().setResponseType('blob')[type](url)
  return new Promise((resolve) => {
    request(ajaxUrl, params).then((res) => {
      resolve(res)
    })
  })
}
export default getData

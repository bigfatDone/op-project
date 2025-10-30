import { uniRequest } from './http'
import { hideLoading } from '@/utils/loading.js'
import apiConfig from './apis/'

export default (api, data, options) => {
  const apiPath = api.split('/').reduce((prev, next) => {
    if (prev[next]) {
      prev = prev[next]
    } else {
      hideLoading()
      console.error(`找不到对应api[${api}]，请检查路径`)
      return ''
    }
    return prev
  }, apiConfig)

  if (apiPath) {
    const myAjax = apiPath.setApiName(api).setData(data)
    if (options) {
      myAjax.setOptions(options)
    }
    return uniRequest(myAjax)
  } else {
    return Promise.reject({
      response: {
        status: false,
        data: null,
        message: ''
      }
    })
  }
}

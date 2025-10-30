import { Axios } from './axios'
import componentBaseUrl from '@/services/component-request'
/**
 * 组件使用的请求方法
 * @param api
 * @param data
 * @returns {Promise<any>}
 */
export const componentRequest = (api, data) =>
  new Promise((resolve, reject) => {
    const _params = api.setData(data)
    _params.baseURL = componentBaseUrl.getBaseUrl().apigateway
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
class BaseUrl {
  constructor() {
    this.env = process.env.VUE_APP_ENV || 'pro'
    this.baseUrl = {
      sit: {
        apigateway: 'https://apigatewaysit.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
      },
      uat: {
        apigateway: 'https://apigatewayuat.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
      },
      ver: {
        apigateway: 'https://apigatewayver.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
      },
      pro: {
        apigateway: 'https://apigateway.oppein.com',
        cdnPath: 'https://mtdsres.oppein.com',
      },
    }
  }
  init(env) {
    this.env = env
  }
  getBaseUrl() {
    return this.baseUrl[this.env]
  }
}
const baseUrlInst = new BaseUrl()

export default baseUrlInst

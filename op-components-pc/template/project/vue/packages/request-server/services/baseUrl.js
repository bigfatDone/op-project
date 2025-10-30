import { inBrowser } from '@/helper/env'
class BaseUrl {
  constructor() {
    this.env = 'pro'
    this.baseUrl = {
      sit: {
        apigateway: 'https://apigatewaysit.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/'
      },
      uat: {
        apigateway: 'https://apigatewayuat.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/'
      },
      ver: {
        apigateway: 'https://apigatewayver.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/'
      },
      pro: {
        apigateway: 'https://apigateway.oppein.com',
        cdnPath: 'https://mtdsres.oppein.com',
        ossPath: 'https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/'
      }
    }
  }
  init(env) {
    this.env = env
    return this
  }
  getBaseUrl() {
    if (inBrowser) {
      return this.baseUrl[sessionStorage.getItem('oppein-component/env') || this.env]
    } else {
      return this.baseUrl[this.env]
    }
  }
}
const baseUrlInst = new BaseUrl()
export default baseUrlInst

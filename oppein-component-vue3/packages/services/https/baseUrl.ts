import { inBrowser } from '@oppein-component-plus/utils'

type ENV = 'sit' | 'uat' | 'ver' | 'pro'
class BaseUrl {
  env: ENV
  baseUrl: {
    sit: {
      apigateway: string
      cdnPath: string
      ossPath: string
    }
    uat: {
      apigateway: string
      cdnPath: string
      ossPath: string
    }
    ver: {
      apigateway: string
      cdnPath: string
      ossPath: string
    }
    pro: {
      apigateway: string
      cdnPath: string
      ossPath: string
    }
  }

  constructor() {
    this.env = 'pro'
    this.baseUrl = {
      sit: {
        apigateway: 'https://apigatewaysit.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com/',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
      },
      uat: {
        apigateway: 'https://apigatewayuat.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com/',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
      },
      ver: {
        apigateway: 'https://apigatewayver.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com/',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
      },
      pro: {
        apigateway: 'https://apigateway.oppein.com',
        cdnPath: 'https://mtdsosscdn.oppein.com/',
        ossPath: 'https://mtdsosscdn.oppein.com/',
      },
    }
  }

  init(env: ENV) {
    this.env = env
    return this
  }

  getBaseUrl() {
    if (inBrowser) {
      return this.baseUrl[sessionStorage.getItem('oppein-component/env') as ENV || this.env]
    }
    else {
      return this.baseUrl[this.env]
    }
  }
}
const baseUrlInst = new BaseUrl()
export default baseUrlInst

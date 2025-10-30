class BaseUrl {
  constructor() {
    this.env = 'pro'
    this.baseUrl = {
      sit: {
        apigateway: 'https://apigatewaysit.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com',
        flowCenter: 'https://pumasit.oppein.com',
        assp: 'https://asspsit.oppein.com',
      },
      uat: {
        apigateway: 'https://apigatewayuat.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com',
        flowCenter: 'https://pumauat.oppein.com',
        assp: 'https://asspuat.oppein.com',
      },
      ver: {
        apigateway: 'https://apigatewayver.oppein.com',
        cdnPath: 'https://mtdsrestest.oppein.com',
        ossPath: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com',
        flowCenter: 'https://pumaver.oppein.com',
        assp: 'https://asspver.oppein.com',
      },
      pro: {
        apigateway: 'https://apigateway.oppein.com',
        cdnPath: 'https://mtdsosscdn.oppein.com',
        ossPath: 'https://mtdsosscdn.oppein.com',
        flowCenter: 'https://puma.oppein.com',
        assp: 'https://assp.oppein.com',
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

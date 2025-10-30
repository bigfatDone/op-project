export default {
  data() {
    return {
      aliImgUrls: {
        noCdn: {
          sit: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
          uat: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
          ver: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/',
          pro: 'https://mtdsosscdn.oppein.com/'
        },
        cdn: {
          sit: 'https://mtdsrestest.oppein.com/',
          uat: 'https://mtdsrestest.oppein.com/',
          ver: 'https://mtdsrestest.oppein.com/',
          pro: 'https://mtdsosscdn.oppein.com/'
        }
      }
    }
  },
  computed: {
    envType() {
      return process?.env?.VUE_APP_NODE_ENV_TYPE?.toLowerCase() || 'pro'
    },
    imgNoCdn() {
      return this.aliImgUrls.noCdn[this.envType]
    },
    imgCdn() {
      return this.aliImgUrls.cdn[this.envType]
    }
  },
  methods: {
    // ajax请求
    async $uniAjax(url, params, options = {}) {
      return await this.$http(url, params, { loading: true, hasToast: false, ...options })
    },
    callUniApi(uniApi, config) {
      return new Promise((resolve, reject) => {
        uniApi({
          ...config,
          success(res) {
            console.log('callUniApi-----', res)
            if (res && res.errMsg && res.errMsg.includes('ok')) {
              resolve(res)
            } else {
              reject(res)
            }
          },
          fail(err) {
            reject(err)
          }
        })
      })
    }
  }
}

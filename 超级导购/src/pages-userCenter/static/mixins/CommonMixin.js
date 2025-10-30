import { mapActions, mapGetters } from 'vuex'
import env from '@/utils/env'
export default {
  mixins: [],
  data() {
    return {
      loadingTips: '数据加载中..',
      noDataTips: '暂无数据哦!',
      noDataUrl: 'miniprogram/userCenter/common/noData.png',
      aliImgUlrs: {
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
      },
      // C端全国域名文章ID
      recommendCmsId: {
        sit: '1633302847021596674',
        uat: '1633302847021596674',
        ver: '1633302847021596674',
        pro: '1634112276880273409'
      },
      userCenterConf: {
        appId: 'wx3713b1d8b100b0be',
        appCode: 'GRZX',
        subAppCode: 'GRZXMP001'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    envType() {
      return process?.env?.VUE_APP_NODE_ENV_TYPE?.toLowerCase() || 'pro'
    },
    imgCdn() {
      return this.aliImgUlrs.cdn[this.envType]
    },
    imgNoCdn() {
      return this.aliImgUlrs.noCdn[this.envType]
    },
    systemInfo() {
      return uni.getSystemInfoSync()
    },
    envVersion() {
      // const accountInfo = uni.getAccountInfoSync()
      // return accountInfo?.miniProgram?.envVersion || 'release'
      // 修改为可控变量，要求保持案例分享统一
      return env.envVersion
    }
  },
  methods: {
    ...mapActions(['userInfoInit']),
    // 打开指定位置的地图
    async openLocation(item) {
      if (!item.lat || !item.lng) {
        return
      }
      const latitude = parseFloat(item.lat)
      const longitude = parseFloat(item.lng)
      // await this.buttonClickCollect('openLocationButton')
      uni.openLocation({
        latitude,
        longitude,
        scale: 18,
        name: item.locationName || '',
        address: item.address || ''
      })
    },
    // 获取节点信息
    getSelectorInfo(selector) {
      return new Promise((resolve) => {
        const query = uni.createSelectorQuery()
        query.select(selector).boundingClientRect()
        query.selectViewport().scrollOffset()
        query.exec((res) => {
          resolve(res)
        })
      })
    },
    // ajax请求
    async $uniAjax(url, params, options = {}) {
      return await this.$http(url, params, { loading: false, hasToast: false, ...options })
    },
    // 生成小程序码
    async qrCodeCreate(page = '', originalScene = '') {
      const params = {
        page,
        encrypt: true,
        appid: this.userCenterConf.appId,
        originalScene,
        width: 500,
        autoColor: false,
        isHyaline: false,
        lineColorR: 1,
        lineColorG: 1,
        lineColorB: 1,
        envVersion: this.envVersion
      }

      const responseData = await this.$uniAjax('userCenter/qrCodeCreate', params)
      return responseData?.data?.qrcodeUrl || ''
    },
    // 获取图片信息
    getImage(path) {
      return new Promise((resolve) => {
        uni.getImageInfo({
          src: path,
          success: function (image) {
            resolve(image)
          }
        })
      })
    },
    // 获取canvas路径
    getCanvasUrl(canvasId = '') {
      return new Promise((resolve) => {
        uni.canvasToTempFilePath(
          {
            canvasId,
            complete: (res) => {
              resolve(res?.tempFilePath)
            }
          },
          this
        )
      })
    },
    /**
     * type = mtdsUserId or shareShopId
     * shareIsShow = true or false
     */
    setMiniprogramShareData(type = 'mtdsUserId', shareIsShow = false, path = 'pages/recommend/index') {
      console.log('pcCmsId', this.pcCmsId)
      // const cmsId = this.recommendCmsId[this.envType]
      const publicQuery = `cmsId=${this.pcCmsId}&shareIsShow=${shareIsShow ? 'yes' : ''}&mpType=saleTool`
      const queryList = {
        mtdsUserId: `${publicQuery}&mtdsUserId=${this.userInfo.id}`,
        shareShopId: `${publicQuery}&shareShopId=${this?.userInfo?.shopId || ''}`
      }
      return {
        path,
        query: queryList[type]
      }
    },
    lessThan10(num) {
      return num < 10 ? `0${num}` : num
    },
    nowTime(type, dateTime, format, formatLine = '-', isMillisecond) {
      let nowTime = null
      let value = null
      if (dateTime) {
        nowTime = new Date(dateTime)
      } else {
        nowTime = new Date()
      }
      if (type === 0) {
        const v = nowTime.valueOf() / 1e3
        if (isMillisecond) {
          return nowTime.valueOf()
        }
        value = parseInt(v, 10)
      } else {
        const y = nowTime.getFullYear()
        const m = this.lessThan10(nowTime.getMonth() + 1)
        const d = this.lessThan10(nowTime.getDate())
        const h = this.lessThan10(nowTime.getHours())
        const m2 = this.lessThan10(nowTime.getMinutes())
        const s = this.lessThan10(nowTime.getSeconds())
        const defaultFormat = `${y}${formatLine}${m}${formatLine}${d}`
        switch (format) {
          case 1:
            value = `${defaultFormat} ${h}:${m2}:${s}`
            break
          case 2:
            value = `${defaultFormat} ${h}:${m2}`
            break
          default:
            value = `${defaultFormat}`
            break
        }
      }
      return value
    }
  }
}

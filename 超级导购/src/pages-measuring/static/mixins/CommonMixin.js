import { mapActions, mapGetters } from 'vuex'
import { btnCollector } from '@/utils/tools'
export default {
  mixins: [],
  data() {
    return {
      loadingTips: '数据加载中..',
      noDataTips: '暂无数据哦!',
      defaultShowTips: '未填写',
      defaultSelectTips: '未选择',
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
      const accountInfo = uni.getAccountInfoSync()
      return accountInfo?.miniProgram?.envVersion || 'release'
    },
    // 状态栏高度
    statusBarHeight() {
      const { statusBarHeight } = wx.getSystemInfoSync()
      return statusBarHeight
    },
    navigationBarHeight() {
      const { statusBarHeight, platform } = wx.getSystemInfoSync()
      let top = 0
      let height = 0
      // #ifdef MP-WEIXIN
      const responseData = wx.getMenuButtonBoundingClientRect()
      height = responseData?.height || height
      top = responseData?.top || top
      // #endif
      if (top && height) {
        return (top - statusBarHeight) * 2 + height
      } else {
        return platform === 'android' ? 48 : 40
      }
    }
  },
  methods: {
    ...mapActions(['userInfoInit']),
    async buttonClickCollect(name, data = {}) {
      await btnCollector(name, data)
    },
    // 打开指定位置的地图
    async openLocation(item) {
      if (!item.lat || !item.lng) {
        return
      }
      await this.buttonClickCollect('sale-tool-open-location', item)
      const latitude = parseFloat(item.lat)
      const longitude = parseFloat(item.lng)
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
    lessThan10(num) {
      return num < 10 ? `0${num}` : num
    },
    nowTime(type, dateTime, format, formatLine = '-', isMillisecond = true) {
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

<script>
import { mapActions } from 'vuex'
import { NO_LOGIN_NEEDED_PAGES, ACCESS_TOKEN, CUSTOMER_TOKEN } from '@/utils/_var'
import { removeUserinfo } from '@/utils/tools'
import storage from './utils/storage'

const doUpdateManager = function () {
  const updateManager = uni.getUpdateManager()
  if (!updateManager) {
    return
  }
  updateManager.onCheckForUpdate(function (res) {
    // 请求完新版本信息的回调
  })

  updateManager.onUpdateReady(function (res) {
    uni.showModal({
      title: '更新提示',
      content: '新版本已经准备好，是否重启应用？',
      success(res) {
        if (res.confirm) {
          // todo: removeUserInfo
          // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
          updateManager.applyUpdate()
        }
      }
    })
  })

  updateManager.onUpdateFailed(function (res) {
    // 新的版本下载失败
  })
}

export default {
  data() {
    return {
      isReady: false
    }
  },
  methods: {
    ...mapActions([
      'getSystemInfo',
      'autoLogin',
      'userInfoInit',
      'selectDictMapByCon',
      'getCustomerWeixinInfo',
      'initFavorite',
      'reportShortLinkVisit'
    ])
  },
  async onLaunch(options) {
    // 数据量太大，去掉字典store缓存
    storage.removeItem('dictMap')
    // console.log('onLaunch options', options)
    // 清空应用绑定状态
    this.$store.commit('setIsBindMp', '')
    const query = options.query || {}

    // 判断链接是否带有token 如存在则写入store、storage
    const accessToken = query?.token || query?.accessToken
    if (accessToken) {
      this.$store.commit('setToken', accessToken)
      this.$storage.setItem(ACCESS_TOKEN, accessToken)
    }

    await this.getSystemInfo()

    if (NO_LOGIN_NEEDED_PAGES.includes(options.path)) {
      // 页面为白名单页面时，不执行登录逻辑
      return
    }

    // 小程序下先检测是否绑定第三方应用
    /* #ifdef MP-WEIXIN */
    await this.autoLogin()

    // 所有分享的内容（案例/装修话题/产品等）均需增加“分享给同事”，屏蔽小程序原生转发功能。
    // 但是在个人中心小程序中嵌入的h5无法直接触发分享，所以只在微信小程序端屏蔽分享按钮
    // https://developers.weixin.qq.com/miniprogram/dev/api/share/wx.hideShareMenu.html 目前只支持安卓
    // wx.hideShareMenu()
    /* #endif */

    // H5下直接获取用户信息
    /* #ifdef H5 */
    // 只有H5项目才需要
    // 判断链接是否带有C端token 如存在则写入storage
    // 如果存在C端token 则不获取用户信息
    const customerToken = query?.customerToken
    if (customerToken) {
      // 清除用户相关信息
      this.$store.commit('setToken', null)
      this.$store.commit('setUserInfo', null)

      removeUserinfo()

      this.$storage.setItem(CUSTOMER_TOKEN, customerToken)
      this.$storage.setItem(ACCESS_TOKEN, customerToken)

      this.getCustomerWeixinInfo()
    } else {
      this.$storage.removeItem(CUSTOMER_TOKEN)
      await this.userInfoInit()
    }
    /* #endif */

    // 客户喜欢 列表初始化。
    this.initFavorite()

    console.info('%cApp Launch', 'color: #42b983;')
    this.isReady = true
    const obj = wx.getEnterOptionsSync()
    if (obj && obj.scene && [1107, 1014].includes(obj.scene)) {
      this.$storage.setItem('sourceData', obj)
    }

    this.reportShortLinkVisit(query)
  },
  async onShow(options) {
    // console.log('onShow options', options)
    const query = options.query || {}
    const accessToken = query?.token || query?.accessToken
    if (accessToken) {
      this.$store.commit('setToken', accessToken)
      this.$storage.setItem(ACCESS_TOKEN, accessToken)
      if (NO_LOGIN_NEEDED_PAGES.includes(options.path)) {
        // 页面为白名单页面时，不执行登录逻辑
        return
      }
      await this.userInfoInit()
    }

    // console.log('this.isReady', this.isReady)
    if (this.isReady) {
      // console.log('非初次进入小程序')
      this.$store.dispatch('getChargingRole')
    }

    uni.hideTabBar({ animation: false })
    doUpdateManager()
    console.info('%cApp Show', 'color: #42b983;')
    const obj = wx.getEnterOptionsSync()
    if (obj && obj.scene && [1107, 1014].includes(obj.scene)) {
      this.$storage.setItem('sourceData', obj)
    }
  },
  onHide() {
    console.info('%cApp Hide', 'color: #42b983;')
  }
}
</script>

<style lang="scss">
/*每个页面公共css */
@import '@oppein/market-uview-ui/index.scss';
// assets scss
@import '@/assets/scss/index.scss';
// assets css
@import '@/assets/css/index.css';

//设置圆角
checkbox.round .wx-checkbox-input,
checkbox.round .uni-checkbox-input {
  border-radius: 50rpx;
  padding: 6rpx;
}

//设置背景色
checkbox.default[checked] .wx-checkbox-input,
checkbox.default.checked .uni-checkbox-input {
  background-color: #4378ff !important;
  border-color: #4378ff !important;
  color: #ffffff !important;
}

//元素使用的时候就是使用 round 和 red
</style>

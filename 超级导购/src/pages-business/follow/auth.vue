<template>
  <div class="wrap">
    <!-- 公众号二维码 -->
    <template v-if="isNew">
      <image
        class="bg-img"
        :src="handlePath(`MTDS/sale-tool-frontend/images/follow/follow-qrcode-${query.type}.png`)"
        mode="widthFix"
        style="width: 750rpx; height: 1624rpx"
        :show-menu-by-longpress="true"
      ></image>
      <div class="btn btn-new" @click="isSubscribe_new">我已关注</div>
    </template>

    <!-- 关注指引 -->
    <template v-else>
      <image
        class="bg-img"
        :src="handlePath(`MTDS/sale-tool-frontend/images/follow/follow-guide.png`)"
        mode="widthFix"
        style="width: 750rpx; height: 1624rpx"
      ></image>
      <div class="btn" @click="isSubscribe">我知道了</div>
    </template>
  </div>
</template>

<script>
/* #ifdef H5 */
import wx from 'weixin-js-sdk'
/* #endif */
import { H5_APPID, H5_APP_CODE, H5_SUB_APP_CODE } from '@/utils/_var'
import env from '@/utils/env'
import { Alert } from '@/utils/dialog'
import { request } from '@/services'
import { handlePath, queryToObject, objectToQuery } from '@/utils/tools'

// C端公众号appid
const H5_APPID_C = {
  UAT: 'wxea839011f5c8c680', // 欧派大家居
  VER: 'wxea839011f5c8c680',
  PRO: 'wx6f1eb35e46dcf53a' // 欧派匠心设计VIP尊享
}
// C端公众号appCode
const H5_APP_CODE_C = {
  UAT: 'CJLB', // 欧派大家居
  VER: 'CJLB',
  PRO: 'TCIM' // 欧派匠心设计VIP尊享
}
// C端公众号subAppCode
const H5_SUB_APP_CODE_C = {
  UAT: 'CJLBSN002', // 欧派大家居
  VER: 'CJLBSN002',
  PRO: 'TCIMIS001' // 欧派匠心设计VIP尊享
}
/*
公众号网页授权页面
页面带type参数为新版本，type=b为b端导购工具使用，type=c为会员小程序、欧铂丽小程序、欧铂尼小程序使用
不带type参数为原优惠宝使用
新旧版本接口不一致，页面旧版本多一个单独关注页面
*/
export default {
  data() {
    return {
      isLoading: false,
      wechatAuth: `/sr-promotion/anonymous/promotion/user/wechat/auth`,
      query: {},
      appId: '',
      appCode: '',
      subAppCode: ''
    }
  },
  computed: {
    isNew() {
      return !!this.query.type
    }
  },
  async onLoad(query) {
    this.query = query
    /* #ifdef H5 */
    this.setConfig()
    if (query.type) {
      this.initStart_new(query)
    } else {
      this.initStart(query)
    }
    /* #endif */
  },
  created() {
    /* #ifdef H5 */
    this.bindBack()
    /* #endif */
  },
  methods: {
    handlePath,
    setConfig() {
      const [APP_ID, APP_CODE, SUB_APP_CODE] =
        this.query.type === 'c' ? [H5_APPID_C, H5_APP_CODE_C, H5_SUB_APP_CODE_C] : [H5_APPID, H5_APP_CODE, H5_SUB_APP_CODE]
      this.appId = APP_ID[env.nodeEnvType]
      this.appCode = APP_CODE[env.nodeEnvType]
      this.subAppCode = SUB_APP_CODE[env.nodeEnvType]
    },
    // 公众号网页授权
    doAuth() {
      this.isLoading = true

      // 删除status参数
      const [domain, params] = window.location.href.split('?')
      const query = queryToObject(params)
      delete query.status
      let authCallBackUrl = `${domain}?${objectToQuery(query)}`

      console.log('env.nodeEnvType', env.nodeEnvType)
      if (env.nodeEnvType !== 'PRO') {
        authCallBackUrl = `${env.gateway}${this.wechatAuth}?page=${encodeURIComponent(authCallBackUrl)}&AppCode=CYHB&SubAppCode=CYHBMP001`
      } else {
        authCallBackUrl = authCallBackUrl.replace('/#', '')
        authCallBackUrl = authCallBackUrl.replace('ai', 'oop')
      }

      console.log(authCallBackUrl, 'authCallBackUrl')

      const authUrl = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${this.appId}&redirect_uri=${encodeURIComponent(
        authCallBackUrl
      )}&response_type=code&scope=snsapi_userinfo#wechat_redirect`

      console.log(authUrl, 'authUrl')
      // setTimeout是为了兼容ios机型需要延迟才能跳转
      setTimeout(() => {
        window.location.replace(authUrl)
      }, 500)
    },
    bindBack() {
      window.history.pushState('forward', null, window.location.hash)
      window.history.forward(1)
      window.addEventListener(
        'popstate',
        (e) => {
          console.log(e, 'back')
          window.localStorage.removeItem('firstH5Auth')
          // 跳转到上一个小程序页面
          wx.miniProgram.navigateBack()
        },
        false
      )
    },

    // 旧版本
    initStart(query) {
      console.log(query, 'query')
      if (query.code) {
        window.localStorage.setItem('firstH5Auth', true)
        this.oauthLogin(query.code)
      } else {
        this.doAuth()
      }
    },
    async oauthLogin(code) {
      this.isLoading = true
      const { status, data } = await this.$http(
        'activity/getOrCreate',
        {
          code
        },
        {
          headers: {
            platform: 'h5',
            appid: this.appId
          }
        }
      )
      this.isLoading = false
      if (!status) {
        Alert('授权失败，请稍后重试！')
      }
    },
    async isSubscribe() {
      /* #ifdef H5 */
      if (this.isLoading) {
        return Alert('用户信息授权未完成，请稍等页面加载完毕！')
      }
      const { status, data, message } = await request('activity/isSubscribe', {
        userId: this.query.userId,
        appid: this.appId
      })
      if (!status) {
        return Alert(message || '获取数据错误')
      }
      console.log(data, 'Subscribe')
      if (data === 'Subscribe') {
        // 进入系统
        console.log('to brand index')
        wx.miniProgram.redirectTo({
          url: '/pages-activity/home/index'
        })
      } else {
        // 跳转关注页
        console.log('to follow index')
        wx.miniProgram.redirectTo({
          url: `/pages-business/follow/index?userId=${this.query.userId}`
        })
      }
      /* #endif */
    },

    // 新版本b端
    async initStart_new(query) {
      console.log(query, 'query')
      if (query.code) {
        window.localStorage.setItem('firstH5Auth', true)
        await this.oauthLogin_new(query.code)
      } else if (query.status === 'UN_AUTH') {
        this.doAuth()
      }
    },
    async oauthLogin_new(code) {
      this.isLoading = true
      const { status } = await this.$http('user/authSnInfo', {
        customerId: this.query.userId,
        code,
        appid: this.appId,
        appCode: this.appCode,
        subAppCode: this.subAppCode
      })
      this.isLoading = false
      if (!status) {
        Alert('授权失败，请稍后重试！')
      }
      // 授权后检查是否已关注
      this.isSubscribe_new()
    },
    async isSubscribe_new() {
      /* #ifdef H5 */
      if (this.isLoading) {
        return Alert('用户信息授权未完成，请稍等页面加载完毕！')
      }
      const { status, data, message } = await this.$http('user/fetchIdentityInfo', {
        phone: this.query.mobile,
        appid: this.appId,
        appCode: this.appCode
      })
      if (!status) {
        return Alert(message || '获取数据错误')
      }
      console.log(data, 'Subscribe')
      if (data.subscribeStatus === 'AUTH_SUBSCRIBE') {
        // 进入系统
        console.log('to brand index')
        if (this.query.type === 'b') {
          wx.miniProgram.redirectTo({
            url: decodeURIComponent(this.query.href)
          })
        } else {
          wx.miniProgram.navigateBack()
        }
      } else if (data.subscribeStatus === 'UNSUBSCRIBE') {
        Alert('请先关注公众号！')
      }
      /* #endif */
    }
  }
}
</script>

<style lang="scss" scoped>
.url-txt {
  word-break: break-word;
  user-select: all;
  cursor: text;
}
.wrap {
  position: relative;
  width: 100%;
  min-height: 100vh;
  .btn {
    position: absolute;
    left: 70rpx;
    bottom: 177rpx;
    width: 608rpx;
    height: 110rpx;
    line-height: 110rpx;
    background: linear-gradient(180deg, #fd7f2d 0%, #f15e42 100%);
    border-radius: 55rpx;
    font-size: 36rpx;
    color: #ffffff;
    text-align: center;
  }
  .btn-new {
    position: fixed;
    bottom: 30rpx;
  }
}
</style>

<template>
  <view class="pc-login op-height-100 op-flex-y">
    <!-- <text>{{ JSON.stringify(query) }}</text> -->
    <div class="op-flex-xy-center op-flex-1">
      <div class="content op-flex-y op-flex-items-center" v-if="show">
        <div class="iconfont icon-pc"></div>
        <template v-if="!isError">
          <div class="tips">MTDS账号电脑端登录确认</div>
          <div class="submit op-m-b-lg" @click="submit">确认登录</div>
          <div class="cancel" @click="cancel">取消登录</div>
        </template>
        <template v-else>
          <div class="tips">二维码已失效，请刷新二维码再试试</div>
          <div class="submit op-m-b-lg" @click="retry">重新扫描</div>
          <div class="cancel op-m-b-lg" @click="$back()">返回首页</div>
        </template>
      </div>
    </div>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { getOauth2AccessToken } from '@/utils/tools'
import { toLoginPage } from '@/utils/uniapi'
import { Alert } from '@/utils/dialog'
const successList = ['LOGIN_SUCCESS', 'AUTHORIZED', 'READY']
export default {
  data() {
    return {
      retryTimes: 0,
      query: {},
      show: false,
      isError: false
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    ...mapActions(['autoLogin']),
    async ready() {
      const { status, data } = await this.$http('common/loginQrCodeShow', { uuid: this.query.uuid }, { hasToast: false })
      if (!status) {
        // 进入页面时判断二维码是否过期，过期则不调用扫码
        this.isError = true
        this.show = true
        return false
      } else if (successList.includes(data.status)) {
        // 若二维码已使用并成功登录，直接跳转首页。
        this.$back()
        return false
      }
      return true
    },
    async init() {
      const { status } = await this.$http('common/loginQrCodeScan', { uuid: this.query.uuid }, { hasToast: false })
      if (!status) {
        this.isError = true
      }
      this.show = true
    },
    async submit() {
      const { status } = await this.$http(
        'common/loginQrCodeAuthorize',
        {
          uuid: this.query.uuid,
          selectedAccountId: this.userInfo.id,
          token: getOauth2AccessToken()
        },
        { loading: '正在授权...', hasToast: false }
      )
      if (status) {
        this.$back()
      } else {
        this.isError = true
      }
    },
    async cancel() {
      const { status } = await this.$http('common/loginQrCodeCancel', { uuid: this.query.uuid })
      if (status) {
        this.isError = true
      }
    },
    retry() {
      wx.scanCode({
        onlyFromCamera: true,
        scanType: ['qrCode'],
        success: ({ result }) => {
          const isWxUrlLink = result.indexOf('https://wxaurl.cn') === 0
          if (!isWxUrlLink) {
            return Alert('无效的二维码')
          } else {
            const queryStr = result.split('?')[1]
            if (!queryStr) {
              return Alert('无效的二维码')
            }
            const params = Object.fromEntries(
              queryStr.split('&').map((x) => {
                const arr = x.split('=')
                const first = arr.shift()
                return [first, arr.join('=')]
              })
            )
            // Alert(JSON.stringify(params))
            if (params.type !== 'qrcode-login') {
              return Alert('无效的二维码')
            }
            this.show = false
            this.isError = false
            this.query = params
            this.init()
          }
          // https://wxaurl.cn/lVqPs0Gtatf?type=qrcode-login&uuid=4282d52874a34843b12590b30d6b234b
        }
      })
    }
  },
  async onLoad(query) {
    this.query = query
    await this.autoLogin()
    // console.log('this.userInfo', this.userInfo)
    if (this.userInfo) {
      const ready = await this.ready()
      if (ready) {
        this.init()
      }
    } else {
      toLoginPage()
    }
  }
}
</script>
<style>
page {
  height: 100%;
}
</style>

<style lang="scss" scoped>
.pc-login {
  .content {
    margin-top: -100rpx;
  }
  .icon-pc {
    font-size: 400rpx;
    color: $u-type-primary;
  }
  .tips {
    color: $uni-text-color;
    font-size: 28rpx;
    margin-bottom: 100rpx;
  }
  .submit {
    background-color: $u-type-primary;
    color: #fff;
    height: 90rpx;
    line-height: 90rpx;
    border-radius: 45rpx;
    width: 600rpx;
    text-align: center;
    &:active {
      opacity: 0.7;
    }
  }
  .cancel {
    line-height: 90rpx;
    color: $u-type-info;
    &:active {
      opacity: 0.7;
    }
  }
}
</style>

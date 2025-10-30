<template>
  <view class="op-login-container">
    <u-navbar
      title="订单查询"
      autoBack
      :fixed="true"
      bgColor="transparent"
      :titleStyle="{ color: 'transparent' }"
      leftIconColor="#fff"
      @leftClick="leftClick"
    ></u-navbar>
    <view class="op-login-bg op-m-b-20">
      <view class="op-login-bg-left"></view>
      <view class="op-login-bg-right"></view>
      <view class="op-login-info">
        <view class="op-login-info-logo op-flex-xy-center">
          <sl-icon name="logo1" color="#517FFF" size="30"></sl-icon>
        </view>
        <view class="op-login-info-title">欧派超级导购</view>
        <view class="op-login-info-desc">本页面仅限于集团人员用以协助经销商排查问题</view>
      </view>
      <view class="op-login-tab op-flex-row op-flex-items-center">
        <u-tabs
          :list="tabsList"
          :activeStyle="{
            color: '#fff',
            transform: 'scale(1.5)'
          }"
          :inactiveStyle="{
            color: '#fff',
            transform: 'scale(1)',
            opacity: '0.8'
          }"
          lineColor="#fff"
        ></u-tabs>
      </view>
    </view>

    <view class="op-login-content">
      <view>
        <view class="op-flex-xy-center op-font-sm op-color-666">本小程序功能仅限于欧派集团及经销商员工使用</view>
        <u-form labelPosition="left" :model="loginParams" ref="loginForm">
          <u-form-item prop="orgNo">
            <view class="op-login-input op-flex op-flex-xy-center">
              <sl-icon name="gongsi" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-m-l-20 op-font-40"
                type="text"
                border="none"
                color="#666666"
                v-model="loginParams.orgNo"
                :maxlength="30"
                placeholder="请输入组织机构"
                placeholderClass="op-login-input-placeholder"
                clearable
                :customStyle="customstyle"
              ></u-input>
            </view>
          </u-form-item>
          <u-form-item prop="account">
            <view class="op-login-input op-m-t-40 op-flex op-flex-xy-center">
              <sl-icon name="kehuxinxi" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-m-l-20 op-font-40"
                type="text"
                border="none"
                color="#666666"
                v-model="loginParams.account"
                :maxlength="30"
                placeholder="请输入账号"
                placeholderClass="op-login-input-placeholder"
                clearable
                :customStyle="customstyle"
              ></u-input>
            </view>
          </u-form-item>
          <u-form-item prop="password">
            <view class="op-login-input op-m-t-40 op-flex op-flex-xy-center">
              <sl-icon name="yanzhengma" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-font-32 op-m-l-20"
                typs="text"
                border="none"
                color="#666666"
                v-model="loginParams.passwordText"
                :maxlength="30"
                placeholder="请输入密码"
                placeholderClass="op-login-input-placeholder"
                :customStyle="customstyle"
                v-if="showPassWord"
              >
                <template slot="suffix">
                  <template v-if="loginParams.passwordText != ''">
                    <u-icon name="eye-off" @tap="changeShowPassWord" color="#bbb" :size="22"></u-icon>
                  </template>
                </template>
              </u-input>
              <u-input
                class="op-font-32 op-m-l-20"
                type="password"
                border="none"
                color="#666666"
                v-model="loginParams.password"
                placeholder="请输入密码"
                placeholderClass="op-login-input-placeholder"
                :customStyle="customstyle"
                ref="password"
                v-else
              >
                <template slot="suffix">
                  <template v-if="loginParams.password != ''">
                    <u-icon name="eye-fill" @tap="changeShowPassWord" color="#bbb" :size="22"></u-icon>
                  </template>
                </template>
              </u-input>
            </view>
          </u-form-item>
        </u-form>

        <view style="margin-top: 96rpx">
          <u-button
            text="立即登录"
            shape="circle"
            color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
            :disabled="isLoginNow"
            @click="handleSubmit"
          ></u-button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { removeUserinfo } from '@/utils/tools'
import { mapActions } from 'vuex'
import { ACCESS_TOKEN } from '@/utils/_var'
import Storage from '@/utils/storage.js'
import { Alert } from '@/utils/dialog'
export default {
  data() {
    return {
      tabsList: [{ name: '账号', type: 'ACCOUNT' }],
      identityType: 'ACCOUNT',
      loginParams: {
        orgNo: '', // 组织机构
        account: '', // 账号
        password: '', // 密码
        passwordText: ''
      },
      isLoginNow: false,
      rules: {
        orgNo: {
          type: 'string',
          required: true,
          message: '请填写组织机构',
          trigger: ['blur', 'change']
        },
        account: {
          type: 'string',
          required: true,
          message: '请填写账号',
          trigger: ['blur', 'change']
        },
        password: {
          type: 'string',
          required: true,
          message: '请填写密码',
          trigger: ['blur', 'change']
        }
      },
      customstyle: {
        'margin-left': '20rpx'
      },
      showPassWord: false
    }
  },
  async onLoad() {
    // 动态设置rules兼容微信小程序
    this.$refs.loginForm && this.$refs.loginForm.setRules(this.rules)
  },
  methods: {
    ...mapActions(['userInfoInit', 'checkSimplePassword', 'unbindThirdPartyByMainUserId', 'bindThirdParty']),
    leftClick() {
      this.$back()
    },
    // 清空参数
    clearParams() {
      this.loginParams.password = ''
      this.loginParams.passwordText = ''
    },
    async handleSubmit() {
      const valid = await this.$refs['loginForm'].validate().catch(() => false)
      if (this.isLoginNow || !valid) {
        return
      }
      this.isLoginNow = true
      // 授权相关文档 https://library.oppein.com/f/eb69da2f165744b3bd3f/
      // identityType: 'MOBILE', 'SMS', 'ACCOUNT'
      // identity_type=ACCOUNT，credential为账号对应的密码
      // identity_type=MOBILE，credential为手机号码对应的密码
      // identity_type=SMS，credential为手机验证码
      const credentialConfig = {
        ACCOUNT: this.showPassWord ? this.loginParams.passwordText : this.loginParams.password
      }
      const params = {
        identifier: `${this.loginParams.account}@${this.loginParams.orgNo}`,
        identityType: this.identityType,
        credential: credentialConfig[this.identityType] || ''
      }
      // console.log('params', params)

      // 本入口只放开给内部员工，所以得先解绑
      await this.unbindThirdPartyByMainUserId(params)

      // 清除用户相关信息
      this.$store.commit('setToken', null)
      this.$store.commit('setUserInfo', null)
      removeUserinfo()

      // 再登录并绑定
      const { status, data } = await this.$http('common/login', params, { hasToast: true, loading: '正在登录' })
      if (data && data.authorizeStatus === 'INACTIVATED') {
        this.$hideLoading()
        this.$store.commit('setToken', data.token)
        Storage.setItem(ACCESS_TOKEN, data.token)
        Alert(
          '温馨提示：当前手机号存在未激活账号，可点击以下链接激活账号',
          () => {
            this.$jumpTo({
              name: 'my-account-activation-mobile',
              params: {
                token: data.token
              }
            })
          },
          '去激活'
        )
        return
      }
      if (status && data && data.token) {
        this.$store.commit('setToken', data.token)
        Storage.setItem(ACCESS_TOKEN, data.token)
      } else {
        return
      }
      const isSimple = await this.checkSimplePassword()
      if (isSimple) {
        return
      }
      this.$Toast('登录成功')
      this.$store.commit('setIsBindMp', 'YES')
      // 第三方应用绑定主账户
      await this.userInfoInit({ isLogin: true, isReload: true, hasToast: false })
      /* #ifdef MP-WEIXIN */
      await this.bindThirdParty()
      /* #endif */
      this.isLoginNow = false
    },
    changeShowPassWord() {
      this.showPassWord = !this.showPassWord
      if (!this.showPassWord) {
        this.$nextTick(() => {
          this.$refs.password.onFocus()
          this.loginParams.password = this.loginParams.passwordText
        })
      } else {
        this.loginParams.passwordText = this.loginParams.password
      }
    }
  },
  onShow() {
    // 小程序下 登录页隐藏左上角按钮
    /* #ifdef MP-WEIXIN */
    // eslint-disable-next-line no-undef
    uni.hideHomeButton()
    /* #endif */
  }
}
</script>
<style>
page {
  background: #fff;
}
</style>
<style lang="scss" scoped>
.cms-code-btn {
  font-size: 30rpx;
  font-weight: 400;
  color: #4367ff;
}
.op-login {
  &-container {
    width: 100%;
    overflow: hidden;
    position: relative;
  }

  &-bg {
    position: relative;
    width: 100%;
    height: 632rpx;
    background-color: #4378ff;
  }
  &-bg-left,
  &-bg-right {
    width: 720rpx;
    height: 720rpx;
    position: absolute;
    background: linear-gradient(to bottom, #fff 0%, transparent 100%);
    opacity: 0.4;
    border-radius: 100%;
  }
  &-info {
    position: absolute;
    top: 140rpx;
    left: 48rpx;
  }
  &-info-logo {
    width: 100rpx;
    height: 100rpx;
    background-color: #ffffff;
    border-radius: 21rpx;
  }
  &-info-title {
    font-size: 60rpx;
    font-weight: bold;
    line-height: 1;
    color: #fff;
    margin-top: 37rpx;
  }
  &-info-desc {
    font-size: 28rpx;
    font-weight: 300;
    line-height: 1;
    color: #fff;
    margin-top: 25rpx;
  }
  &-bg-left {
    top: -420rpx;
    left: -420rpx;
  }
  &-bg-right {
    top: -360rpx;
    right: -360rpx;
  }

  &-tab {
    position: absolute;
    bottom: 0;
    left: 20rpx;
    right: 20rpx;
    height: 150rpx;
    margin-left: 50rpx;
    border-top-left-radius: 20rpx;
    border-top-right-radius: 20rpx;
    /deep/ .u-tabs__wrapper__nav__line {
      height: 10rpx;
      border-radius: 15rpx;
    }
  }

  &-content {
    padding: 0 60rpx;
    margin-top: 96rpx;
    margin-bottom: 40rpx;
    /deep/ .u-form-item__body {
      padding: 0 0 10rpx 0;
    }
  }

  &-input {
    width: 100%;
    height: 88rpx;
    padding: 0 30rpx;
    background-color: #f0f0fc;
    border-radius: 50rpx;
    box-sizing: border-box;

    &-icon {
      width: 30rpx;
      height: 38rpx;
    }

    /deep/ &-placeholder {
      color: #acacbb !important;
    }

    /deep/ .u-form-item__body__right__message {
      margin-left: 0 !important;
      margin-top: 5rpx;
    }
  }

  &-submit {
    width: 100%;
    height: 90rpx;
    border-radius: 45rpx;
    text-align: center;
    color: #ffffff;
  }
}
</style>

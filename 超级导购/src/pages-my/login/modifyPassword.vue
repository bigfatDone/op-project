<template>
  <view class="op-login-container">
    <view class="op-login-bg op-m-b-20">
      <view class="op-login-bg-left"></view>
      <view class="op-login-bg-right"></view>
      <view class="op-login-info">
        <view class="op-login-info-logo op-flex-xy-center">
          <sl-icon name="logo1" color="#517FFF" size="30"></sl-icon>
        </view>
        <view class="op-login-info-title">欧派超级导购</view>
        <view class="op-login-info-desc">全新运营内容 让客户营销更简单</view>
      </view>
    </view>
    <view class="op-login-content">
      <u-form labelPosition="left" :model="params" ref="submitForm">
        <u-form-item prop="oldPassword">
          <view class="op-login-input op-m-t-20 op-flex op-flex-xy-center">
            旧密码：
            <u-input
              class="op-font-32 op-m-l-20"
              type="password"
              border="none"
              color="#666666"
              v-model="params.oldPassword"
              placeholder="请输入密码"
              placeholderClass="op-login-input-placeholder"
              clearable
              :customStyle="customstyle"
            ></u-input>
          </view>
        </u-form-item>
        <u-form-item prop="newPassword">
          <view class="op-login-input op-m-t-20 op-flex op-flex-xy-center">
            新密码：
            <u-input
              class="op-font-32 op-m-l-20"
              type="password"
              border="none"
              color="#666666"
              v-model="params.newPassword"
              placeholder="请输入密码"
              placeholderClass="op-login-input-placeholder"
              clearable
              :customStyle="customstyle"
            ></u-input>
          </view>
        </u-form-item>
        <u-form-item prop="newPasswordAgain">
          <view class="op-login-input op-m-t-20 op-flex op-flex-xy-center">
            再次输入：
            <u-input
              class="op-font-32 op-m-l-20"
              type="password"
              border="none"
              color="#666666"
              v-model="params.newPasswordAgain"
              placeholder="请输入密码"
              placeholderClass="op-login-input-placeholder"
              clearable
              :customStyle="customstyle"
            ></u-input>
          </view>
        </u-form-item>
      </u-form>
      <view class="op-font-28 op-color-666">
        <view class="op-m-t-20">注：</view>
        <view class="op-m-t-20">新密码至少包含字母，数字，且不少于8位</view>
        <view class="op-m-t-20">{{ modifyPasswordTips[modifyPasswordType] }}</view>
      </view>
      <view style="margin-top: 96rpx">
        <u-button
          text="确认修改"
          shape="circle"
          :disabled="disabled"
          color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
          @click="handleSubmit"
        ></u-button>
      </view>
    </view>
  </view>
</template>

<script>
import { Toast } from '@/utils/dialog'
import { request } from '@/services'
import { asyncdDelay } from '@/utils/tools.js'
import { USERINFO, ACCESS_TOKEN } from '@/utils/_var.js'
export default {
  data() {
    return {
      modifyPasswordType: 'MOBILE',
      modifyPasswordTips: {
        MOBILE: '密码修改成功后，当前登录账号的手机号的登录密码会将修改为新密码，请知悉',
        ACCOUNT: '密码修改成功后，当前登录账号的账号密码会将修改为新密码，请知悉'
      },
      params: {
        oldPassword: '',
        newPassword: '',
        newPasswordAgain: ''
      },
      rules: {
        oldPassword: {
          type: 'string',
          required: true,
          message: '请输入旧密码',
          trigger: ['blur', 'change']
        },
        newPassword: [
          {
            type: 'string',
            required: true,
            message: '请输入新密码',
            trigger: ['blur', 'change']
          },
          {
            validator: (rule, value, callback) => {
              const reg = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
              if (!reg.test(this.params.newPassword)) {
                callback(new Error('新密码不符合复杂度要求'))
              } else {
                callback()
              }
            },
            trigger: ['blur', 'change']
          }
        ],
        newPasswordAgain: [
          {
            type: 'string',
            required: true,
            message: '请再次输入新密码',
            trigger: ['blur', 'change']
          },
          {
            validator: (rule, value, callback) => {
              if (this.params.newPassword !== value) {
                callback(new Error('再次输入密码与新密码不一致'))
              } else {
                callback()
              }
            },
            trigger: ['blur', 'change']
          }
        ]
      },
      customstyle: {
        'margin-left': '20rpx'
      }
    }
  },
  computed: {
    disabled() {
      const reg = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/
      return (
        this.params.oldPassword === '' || // 旧密码不为空
        this.params.newPassword === '' || // 新密码不为空
        !reg.test(this.params.newPassword) || // 新密码符合复杂度要求
        this.params.newPassword !== this.params.newPasswordAgain
      ) // 再次输入新密码相同
    }
  },
  async onLoad(query) {
    this.modifyPasswordType = query.authorizeIdentityType
    await asyncdDelay(100)
    // 动态设置rules兼容微信小程序
    this.$refs.submitForm && this.$refs.submitForm.setRules(this.rules)
  },
  methods: {
    async handleSubmit() {
      const valid = await this.$refs['submitForm'].validate().catch(() => false)
      if (!valid) {
        return
      }
      const data = {
        type: 'modify',
        oldPassword: this.params.oldPassword,
        newPassword: this.params.newPassword
      }
      const api = this.modifyPasswordType === 'ACCOUNT' ? 'resetPassword' : 'resetMobilePassword'
      const { status, message } = await request('common/' + api, data)
      if (!status) {
        Toast(message)
        return
      }
      this.$storage.removeItem(USERINFO)
      this.$store.commit('setUserInfo', null)

      this.$storage.removeItem(ACCESS_TOKEN)
      this.$store.commit('setToken', null)

      this.$store.commit('setWorkPermissions', null)

      Toast('修改成功', 2000, () => {
        uni.navigateBack()
      })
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
    position: relative;
  }

  &-bg {
    position: relative;
    width: 100%;
    height: 432rpx;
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

  &-content {
    padding: 0 60rpx;
    margin: 20rpx 0;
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

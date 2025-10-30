<template>
  <view class="op-login-container">
    <view class="login-header rounded-b-3">
      <view class="circle c1"></view>
      <view class="circle c2"></view>
      <view class="content">
        <view class="op-flex op-flex-between">
          <view class="logo op-flex-xy-center">
            <sl-icon name="logo1" color="#517FFF" size="66rpx"></sl-icon>
          </view>
        </view>
        <view class="title">欧派超级导购</view>
        <view class="subtitle">全新运营内容 让客户营销更简单</view>
      </view>
      <view class="tab-panel op-flex op-flex-items-end">
        <view
          class="item"
          v-for="item in tabsList"
          :key="item.type"
          :class="[item.type === identityType && 'active']"
          @click="onClickTabs(item)"
        >
          {{ item.name }}
        </view>
      </view>
    </view>

    <view class="op-login-content">
      <view class="op-login-head-tips op-p-b-lg">本小程序功能仅限于欧派集团及经销商员工使用</view>
      <view class="op-m-t-40" v-show="identityType === 'WX'">
        <u-button
          text="手机号快捷登录"
          shape="circle"
          color="#07c160"
          :open-type="!descriptionChecked ? '' : 'getPhoneNumber'"
          @getphonenumber="handleSubmitWx"
          :disabled="!descriptionChecked"
        ></u-button>
      </view>

      <view v-show="identityType !== 'WX'">
        <u-form labelPosition="left" :model="loginParams" ref="loginForm">
          <u-form-item prop="mobile">
            <view class="op-login-input op-flex op-flex-xy-center">
              <sl-icon name="shoujihao" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-m-l-20 op-font-40"
                type="number"
                border="none"
                color="#666666"
                v-model="loginParams.mobile"
                :maxlength="11"
                placeholder="请输入手机号"
                placeholderClass="op-login-input-placeholder"
                clearable
                :customStyle="customstyle"
              ></u-input>
            </view>
          </u-form-item>
          <u-form-item prop="authenticationCode" v-if="identityType === 'SMS'">
            <view class="op-login-input op-m-t-40 op-flex op-flex-xy-center">
              <sl-icon name="duanxin1" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-font-32 op-m-l-20"
                type="number"
                border="none"
                color="#666666"
                v-model="loginParams.authenticationCode"
                :maxlength="6"
                placeholder="请输入验证码"
                placeholderClass="op-login-input-placeholder"
                clearable
                :customStyle="customstyle"
              >
                <template slot="suffix">
                  <view class="cms-code-btn" @tap="getCode">{{ codeTips }}</view>
                  <u-code ref="cmsCodeRef" @change="codeChange" seconds="60" changeText="X秒"></u-code>
                </template>
              </u-input>
            </view>
          </u-form-item>
          <u-form-item prop="password" v-if="identityType === 'MOBILE'">
            <view class="op-login-input op-m-t-40 op-flex op-flex-xy-center">
              <sl-icon name="yanzhengma" color="#acacbb" size="20"></sl-icon>
              <u-input
                class="op-font-32 op-m-l-20"
                typs="text"
                border="none"
                color="#666666"
                v-model="loginParams.passwordText"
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

        <view style="margin-top: 48rpx">
          <u-button
            text="立即登录"
            shape="circle"
            color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
            :disabled="isLoginNow || !descriptionChecked"
            @click="handleSubmit"
          ></u-button>
        </view>
      </view>

      <view class="op-login-description op-m-t-lg op-flex-y-center op-flex-center">
        <view class="checkbox">
          <u-checkbox
            shape="circle"
            size="32rpx"
            :checked="descriptionChecked"
            activeColor="#4378FF"
            label="已阅读"
            labelSize="24rpx"
            labelColor="#333"
            name="1"
            @change="descriptionChecked = !descriptionChecked"
          ></u-checkbox>
        </view>
        <span class="tips" @click="toOppeinDescription">《欧派家居集团用户使用服务协议》</span>
      </view>

      <view class="op-m-t-50">
        <u-button
          text="暂不登录"
          size="small"
          shape="circle"
          @click="$jumpTo({ name: 'home', type: 'reLaunch' })"
          :customStyle="notLoginStyle"
        ></u-button>
      </view>
    </view>

    <!--账号各种异常状态  -->
    <u-modal
      :title="accountAnomaly.status !== -2 ? '温馨提示' : ''"
      :show="accountAnomaly.show"
      @confirm="handleAccountAnomaly"
      @cancel="closeAccountAnomaly"
      :confirmText="accountAnomaly.confirmText"
      :showCancelButton="accountAnomaly.confirmText === '发送短信提醒'"
      :closeOnClickOverlay="accountAnomaly.status === -2"
      @close="closeAccountAnomaly"
    >
      <!-- // status: 无账号：-2， 未激活：0，禁用：2，审核中/审核不通过：-3 -->
      <view class="unregisteredDialog-content">
        <div class="tips">
          {{
            accountAnomaly.status !== -2
              ? accountAnomaly.msg && accountAnomaly.msg.split('：') && accountAnomaly.msg.split('：').length
                ? accountAnomaly.msg.split('：')[1]
                : ''
              : '温馨提示：仅限欧派员工登录使用！当前手机号无MTDS账号，如果是商场人员，可以点击以下按钮快速申请账号。'
          }}
        </div>
        <view class="op-flex op-flex-column op-m-t-20 account-info" v-if="accountAnomaly.status !== -2">
          <view class="account-info-table">
            <view class="op-flex account-info-table-tr">
              <view class="op-flex-1 op-flex-xy-center op-p-20 account-info-table-td td-label">账号</view>
              <view class="op-flex-3 op-flex-y-center op-p-20 account-info-table-td td-content">
                {{ accountAnomaly.name ? `${accountAnomaly.name}(${accountAnomaly.account})` : accountAnomaly.account }}
              </view>
            </view>
            <view class="op-flex account-info-table-tr">
              <view class="op-flex-1 op-flex-xy-center op-p-20 account-info-table-td td-label">手机号</view>
              <view class="op-flex-3 op-flex-y-center op-p-20 account-info-table-td">{{ accountAnomaly.phone }}</view>
            </view>
          </view>
        </view>
        <!-- <template v-if="accountAnomaly.status === -3">
          <div class="op-flex-xy-center op-p-t-40">
            <sl-image-custom
              :src="unregisteredDialogPic"
              width="300rpx"
              height="300rpx"
              :isPreview="true"
              :previewImages="[unregisteredDialogPic]"
            ></sl-image-custom>
          </div>
          <div class="op-flex-xy-center">
            <u-text text="超级导购赋能沟通群" align="center" color="#798090" :size="14"></u-text>
          </div>
        </template> -->
      </view>
    </u-modal>
  </view>
</template>

<script>
import { Toast, Alert } from '@/utils/dialog'
import { mapActions, mapGetters } from 'vuex'
import { isMobile } from '@/utils/validate'
import { WX_APPID, NOT_LOGIN_CODE, ACCESS_TOKEN } from '@/utils/_var'
import { getUserPhoneNumberByCode } from '@/utils/uniapi'
import Storage from '@/utils/storage.js'
// import env from '@/utils/env'
// const unregisteredDialogPic = `${env.ossUrl}/MTDS/sale-tool-frontend/images/home/super-sales-group-no-title.png`
export default {
  data() {
    return {
      query: null, // 获取跳转前参数
      tabsList: [
        { name: '快捷登录', type: 'WX' },
        // { name: '密码登录', type: 'MOBILE' },
        { name: '验证码登录', type: 'SMS' }
      ],
      identityType: 'WX',
      loginParams: {
        mobile: '', // 手机号
        password: '', // 密码
        authenticationCode: '', // 验证码
        passwordText: ''
      },
      isLoginNow: false,
      codeTips: '',
      // unregisteredDialogPic,
      rules: {
        mobile: {
          type: 'string',
          required: true,
          message: '请填写手机号',
          trigger: ['blur', 'change']
        }
      },
      customstyle: {
        'margin-left': '20rpx'
      },
      notLoginStyle: {
        width: '350rpx',
        color: '#666'
      },
      showPassWord: false,
      descriptionChecked: false,
      accountAnomaly: {
        show: false,
        msg: '',
        status: null,
        account: '',
        mobile: '',
        phone: '',
        name: '',
        confirmText: '确定',
        token: ''
      },
      wxCode: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    ...mapActions(['userInfoInit', 'checkSimplePassword', 'bindThirdParty']),
    // 切换登录方式
    onClickTabs(item) {
      this.identityType = item.type
      this.showPassWord = false

      this.clearParams()

      // 切换模式清除校验结果
      this.$refs['loginForm'] && this.$refs['loginForm'].clearValidate()

      const rules = this.$deepClone(this.rules)
      if (item.type === 'SMS') {
        rules.authenticationCode = {
          type: 'string',
          required: true,
          message: '请填写验证码',
          trigger: ['blur', 'change']
        }
      } else if (item.type === 'MOBILE') {
        rules.password = {
          type: 'string',
          required: true,
          message: '请填写密码',
          trigger: ['blur', 'change']
        }
      }

      if (item.type !== 'WX') {
        // 动态设置rules兼容微信小程序
        this.$refs.loginForm && this.$refs.loginForm.setRules(rules)
      }
    },
    // 清空参数
    clearParams() {
      this.loginParams.password = ''
      this.loginParams.passwordText = ''
      this.loginParams.authenticationCode = ''
    },
    // 验证码变化
    codeChange(text) {
      this.codeTips = text
    },
    // 未注册或被禁用时 校验账号是否异常状态
    async getAccountStatusFun(mobile) {
      const { status, code, data } = await this.$http('common/getAccountStatus', { mobile }, { hasToast: false })
      console.log(status, code, data)
      // status: 无账号：-2， 未激活：0，禁用：2，审核中/审核不通过：-3，  5为失效
      this.accountAnomaly.msg = data?.msg
      this.accountAnomaly.show = data?.status !== null
      this.accountAnomaly.status = data?.status
      this.accountAnomaly.phone = mobile
      this.accountAnomaly.account = data?.account
      this.accountAnomaly.mobile = data?.mobile
      this.accountAnomaly.name = data?.name
      this.accountAnomaly.token = data?.token

      if (data?.status === 0) {
        this.accountAnomaly.confirmText = '去激活'
      } else if (data?.status === 5) {
        this.accountAnomaly.confirmText = '发送短信提醒'
      } else if (data?.status === -2) {
        this.accountAnomaly.confirmText = '去申请账号'
      } else if (data?.status === 2 || data?.status === -3) {
        this.accountAnomaly.confirmText = '查看操作指引'
      } else {
        this.accountAnomaly.confirmText = '确定'
      }

      return data
    },
    // 获取验证码
    async getCode() {
      const { mobile } = this.loginParams
      if (!isMobile(mobile)) {
        Toast('请填写正确的手机号')
        return
      }
      if (!this.$refs.cmsCodeRef.canGetCode) {
        Toast('倒计时结束后再发送')
        return
      }
      this.$showLoading('正在获取验证码')
      try {
        const { status, code, message } = await this.$http('common/getVerifyCode', { mobile }, { hasToast: false })
        this.$hideLoading()
        if (!status) {
          // 110014 表示手机号/微信绑定的手机号未在系统中找到主账号 弹出弹窗
          // 110019 账号被禁用
          if (NOT_LOGIN_CODE.includes(code)) {
            this.getAccountStatusFun(this.loginParams.mobile)
            return
          }
          Toast(message || '验证码发送失败，请稍候重试')
          this.$refs.cmsCodeRef.reset()
          return
        }
        Toast('验证码已发送')
        this.$refs.cmsCodeRef.start()
      } catch (error) {
        console.error('getVerifyCode error', error)
        this.$hideLoading()
      }
    },
    // 手机号密码或手机号验证码登录
    async handleSubmit() {
      const valid = await this.$refs['loginForm'].validate().catch(() => false)
      if (this.isLoginNow || !valid || !this.descriptionChecked) {
        return
      }
      this.isLoginNow = true
      // 授权相关文档 https://library.oppein.com/f/eb69da2f165744b3bd3f/
      // identityType: 'MOBILE', 'SMS', 'ACCOUNT'
      // identity_type=ACCOUNT，credential为账号对应的密码
      // identity_type=MOBILE，credential为手机号码对应的密码
      // identity_type=SMS，credential为手机验证码
      const credentialConfig = {
        MOBILE: this.showPassWord ? this.loginParams.passwordText : this.loginParams.password,
        SMS: this.loginParams.authenticationCode
      }
      const params = {
        identifier: this.loginParams.mobile,
        identityType: this.identityType,
        credential: credentialConfig[this.identityType] || ''
      }
      const loginPageParams = JSON.stringify(this.query) === '{}' ? null : this.query
      const { status, data, code } = await this.$http('common/login', params, { hasToast: true, loading: '正在登录' })

      if (data && data.authorizeStatus === 'INACTIVATED') {
        this.$store.commit('setToken', data.token)
        Storage.setItem(ACCESS_TOKEN, data.token)
        this.$hideLoading()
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
        if (NOT_LOGIN_CODE.includes(code)) {
          this.getAccountStatusFun(this.loginParams.mobile)
        }
        this.isLoginNow = false
        return
      }
      const isSimple = await this.checkSimplePassword()
      if (isSimple) {
        return
      }
      Toast('登录成功')
      this.$store.commit('setIsBindMp', 'YES')
      await this.userInfoInit({ isLogin: true, isReload: true, hasToast: false, loginPageParams })
      // 第三方应用绑定主账户
      /* #ifdef MP-WEIXIN */
      await this.bindThirdParty()
      /* #endif */
      this.isLoginNow = false
    },
    async getUserPhoneNumberByCode() {
      // 触发异常状态需要用到手机号 这个时候先获取一遍
      const { status, data } = await getUserPhoneNumberByCode(this.wxCode)
      if (status) {
        this.loginParams.mobile = data
      }
    },
    // 微信授权登录 不需要授权提示
    async handleSubmitWx(returnData) {
      if (!this.descriptionChecked) {
        return
      }
      const { target } = returnData
      if (target.errMsg === 'getPhoneNumber:ok') {
        this.$showLoading('正在登录...')
        const loginPageParams = JSON.stringify(this.query) === '{}' ? null : this.query
        this.wxCode = returnData.detail.code
        // 触发异常状态需要用到手机号 这个时候先获取一遍
        await this.getUserPhoneNumberByCode()
        const params = {
          tpPlatform: 'mp-weixin',
          tpPlatformId: WX_APPID,
          tpAuthType: 'MOBILE',
          tpAuthCode: returnData.detail.code
        }
        const { status, data, message } = await this.$http('common/thirdPartyLogin', params)
        if (!status) {
          this.$hideLoading()
          message && setTimeout(() => Toast(message), 0)
          this.getAccountStatusFun(this.loginParams.mobile)
          return
        }
        Storage.setItem(ACCESS_TOKEN, data.token)
        this.$store.commit('setToken', data.token)
        if (data && data.authorizeStatus === 'INACTIVATED') {
          this.$hideLoading()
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
        Toast('登录成功')
        await this.userInfoInit({ isLogin: true, isReload: false, loginPageParams })
        await this.bindThirdParty()
      } else {
        console.log('getPhoneNumber returnData', returnData)
        Toast('允许获取手机号才能继续登录')
      }
    },
    async handleAccountAnomaly() {
      if (this.accountAnomaly.confirmText === '确定') {
        this.accountAnomaly.show = false
      } else if (this.accountAnomaly.confirmText === '去激活') {
        this.$jumpTo({
          name: 'my-account-activation',
          params: {
            token: this.accountAnomaly.token
          }
        })
      } else if (this.accountAnomaly.confirmText === '发送短信提醒') {
        this.accountAnomaly.show = false
        this.handleAccountDisabledDialog()
      } else if (this.accountAnomaly.confirmText === '去申请账号') {
        this.$jumpTo({
          name: 'my-account-apply',
          params: {
            identityType: this.identityType,
            phone: this.accountAnomaly.phone
          }
        })
      } else if (this.accountAnomaly.confirmText === '查看操作指引') {
        // 审核中/禁用条件下
        this.$jumpTo({
          name: 'operation-guidance',
          params: {
            token: this.accountAnomaly.token,
            status: this.accountAnomaly.status
          }
        })
      }
    },
    closeAccountAnomaly() {
      this.accountAnomaly.show = false
    },
    // 禁用/失效发送短信
    async handleAccountDisabledDialog() {
      this.accountAnomaly.show = false
      const { status } = await this.$http('user/sendAccountDisabledMsgToAdmin', {
        phone: this.accountAnomaly.phone
      })
      if (status) {
        Alert('温馨提示：已发送短信提醒商场admin，若长时间未处理，请线下联系商场admin！')
      } else {
        Toast('发送失败')
      }
    },
    // 切换显示隐藏密码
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
    },
    // 跳转到用户协议说明
    toOppeinDescription() {
      this.$jumpTo({ name: 'oppein-description' })
    }
  },
  async onLoad(query) {
    this.query = query
  },
  onShow() {
    // 小程序下 登录页隐藏左上角按钮
    /* #ifdef MP-WEIXIN */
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
.login-header {
  padding: 140rpx 48rpx 0;
  background: #4378ff;
  overflow: hidden;
  position: relative;
  .circle {
    position: absolute;
    width: 721rpx;
    height: 721rpx;
    border-radius: 50%;
    background-image: linear-gradient(180deg, #78b0ff 0%, #4378ff 100%);
    z-index: 1;
  }
  .c1 {
    left: -437rpx;
    top: -450rpx;
  }
  .c2 {
    left: 359rpx;
    top: -356rpx;
  }
  .content {
    position: relative;
    z-index: 2;
    padding-bottom: 100rpx;
  }
  .logo {
    width: 120rpx;
    height: 120rpx;
    background-color: #ffffff;
    border-radius: 21rpx;
  }
  .title {
    font-size: 60rpx;
    font-weight: bold;
    line-height: 1;
    font-size: 48rpx;
    color: #ffffff;
    margin-top: 47rpx;
  }
  .subtitle {
    height: 40rpx;
    line-height: 40rpx;
    opacity: 0.79;
    font-weight: 400;
    font-size: 28rpx;
    color: #ffffff;
    margin-top: 18rpx;
  }
}
.tab-panel {
  color: #ffffff;
  padding-bottom: 55rpx;
  .item {
    height: 42rpx;
    line-height: 42rpx;
    font-weight: 400;
    font-size: 30rpx;
    &.active {
      height: 50rpx;
      line-height: 50rpx;
      font-weight: 600;
      font-size: 42rpx;
      position: relative;
      &:after {
        content: '';
        display: block;
        position: absolute;
        bottom: -20rpx;
        left: 0;
        width: 50rpx;
        height: 10rpx;
        background: #ffffff;
        border-radius: 7rpx;
      }
    }
    & + .item {
      margin-left: 67rpx;
    }
  }
}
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

  &-head-tips {
    font-size: 26rpx;
    font-weight: 500;
    color: #333;
    text-align: center;
  }

  &-description {
    font-size: 24rpx;
    font-weight: 400;
    color: #666;
    .tips {
      color: #4378ff;
    }
  }
}
.unregisteredDialog-content {
  .tips {
    width: 550rpx;
    margin: 0 auto;
    text-align: center;
    font-size: 32rpx;
    line-height: 1.8em;
  }
  .pic {
    text-align: center;
  }
}
.account-info {
  background: #f6f8fe;
  &-table {
    border: 1rpx solid #dcdcdc;
    background-color: #f3f3f3;
    &-tr {
      &-td {
        padding: 20rpx;
        border-right: 1rpx solid #dcdcdc;
      }
      .td-label {
        border-right: 1rpx solid #dcdcdc;
      }
      .td-content {
        word-wrap: break-word;
        white-space: normal;
      }
    }
    &-tr:first-child {
      border-bottom: 1rpx solid #dcdcdc;
    }
  }
}
.op-login-container {
  /deep/ .u-modal {
    color: #333;
  }
  /deep/ .u-modal__title {
    color: #333 !important;
  }
  /deep/ .u-modal__button-group__wrapper.u-modal__button-group__wrapper--confirm {
    font-weight: 600;
  }
}
</style>

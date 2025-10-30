<template>
  <view class="op-login-container op-height-100">
    <u-navbar title=" " leftIcon=" " :fixed="true" :placeholder="true" bgColor="transparent" :titleStyle="{ color: '#fff' }"></u-navbar>
    <view class="op-login-bg op-m-b-lg">
      <view class="op-login-bg-left"></view>
      <view class="op-login-bg-right"></view>
    </view>
    <view class="op-login-info op-flex op-m-lg op-flex-xy-center">
      <view class="op-login-info-logo2 op-flex-xy-center">
        <sl-icon name="logo1" color="#517FFF" size="50"></sl-icon>
      </view>
      <!-- <view class="op-login-info-logo op-flex-xy-center">
        <sl-icon name="logo1" color="#517FFF" size="30"></sl-icon>
      </view>
      <div class="op-m-l-lg">
        <view class="op-login-info-title">欧派超级导购</view>
        <view class="op-login-info-desc">全新运营内容 让客户营销更简单</view>
      </div> -->
    </view>

    <div v-if="!isLoadEnd || !!errorMsg" class="op-p-lg op-flex-xy-center" style="height: 30vh">
      <text class="op-font-32 op-color-fff">{{ errorMsg }}</text>
    </div>
    <template v-else>
      <div class="op-text-center op-m-lg" v-if="accountInfo">
        <div class="op-color-fff op-font-28 op-m-b-base">欢迎您加入</div>
        <div class="op-color-fff op-font-40">
          {{ accountInfo.orgNo }}
          {{ accountInfo.orgName }}
        </div>
      </div>

      <div class="op-m-lg op-p-lg info_form" v-if="accountInfo">
        <div class="cell">
          <div class="label">真实姓名</div>
          <div class="value">{{ accountInfo.name }}</div>
        </div>
        <div class="cell">
          <div class="label">工号</div>
          <div class="value">{{ accountInfo.no }}</div>
        </div>
        <div class="cell">
          <div class="label">所属部门/门店</div>
          <div class="value">{{ accountInfo.departmentName }}</div>
        </div>
        <div class="cell">
          <div class="label">岗位类型</div>
          <div class="value">{{ accountInfo.positionTypeName || accountInfo.positionName }}</div>
        </div>
      </div>

      <view class="input_form op-m-t-40">
        <div class="cell">
          <div class="op-color-666 op-m-b-base">
            <span class="op-font-28 op-m-r-lg">手机号码</span>
            <span class="op-font-20">(若手机号不正确，可以点击手机号编辑修改)</span>
          </div>
          <div class="value op-flex op-flex-between op-flex-items-center">
            <input v-model="userMobile" type="number" border="none" placeholder="请输入手机号码" />
            <!-- <u-icon name="edit-pen" size="30rpx"></u-icon> -->
            <div style="width: 150rpx">
              <u-button
                text="一键授权"
                shape="circle"
                type="primary"
                size="mini"
                open-type="getPhoneNumber"
                @getphonenumber="getPhoneNumber"
              ></u-button>
            </div>
          </div>
        </div>
        <div class="cell">
          <div class="op-color-666 op-font-28 op-m-b-base">验证码</div>
          <div class="value op-flex op-flex-between op-flex-items-center">
            <input v-model="authenticationCode" type="number" :border="true" placeholder="请输入验证码" />
            <div
              @click="authenticationCodeSend"
              :class="[
                'authenticationCode',
                countdown === 0 && 'authenticationCode_ready',
                authenticationCodeSendDisabled && 'authenticationCode_disabled'
              ]"
            >
              {{ countdown === 0 ? '获取验证码' : countdown + 's后重新获取' }}
            </div>
          </div>
        </div>

        <u-button
          text="确认激活"
          shape="circle"
          color="linear-gradient(to right, #4378FF 0%, #2F80ED 100%)"
          :disabled="disabled || loading"
          @click="checkRepeatAccountActivatedByMobile"
        ></u-button>
      </view>
    </template>
    <!-- 询问是否合并 -->
    <u-modal
      :show="mergeDialog"
      title="温馨提示"
      @cancel="mergeDialog = false"
      :showCancelButton="true"
      @confirm="submit('merge')"
      :async-close="true"
    >
      <view class="confirm-panel" v-if="accountInfo">
        {{ accountInfo.no }}({{ accountInfo.orgNo }})的手机号码{{ userMobile }}已在组织内存在账号，请确认是否与该手机号码的账号合并
        <div class="repeatList">
          <div class="item" v-for="item in repeatList" :key="item.id">
            <span class="op-flex-1">{{ item.name }}</span>
            <span class="op-flex-2">{{ item.departmentName }}</span>
            <span class="op-flex-2">{{ item.positionTypeName || item.positionName }}</span>
          </div>
        </div>
      </view>
    </u-modal>

    <!-- 询问是合并还是离职新增 -->
    <u-modal
      :show="leavedAddDialog"
      title="温馨提示"
      @cancel="leavedAddDialog = false"
      :showCancelButton="true"
      confirm-text="选择"
      @confirm="leavedAddDialogActionSheet = true"
      :async-close="true"
    >
      <view class="confirm-panel" v-if="accountInfo">
        {{ accountInfo.no }}({{ accountInfo.orgNo }})的手机号码{{ userMobile }}
        与以下组织内成员的手机号重复了，请确认需复制账号或强制新增账号？
        <div class="repeatList">
          <div class="item" v-for="item in repeatList" :key="item.id">
            <span class="op-flex-1">{{ item.name }}</span>
            <span class="op-flex-1">{{ item.orgNo }}</span>
            <span class="op-flex-2">{{ item.departmentName }}</span>
            <span class="op-flex-1">{{ item.positionTypeName || item.positionName }}</span>
          </div>
        </div>
        <!-- <div>1.强制新增后，该手机账号绑定的原账号将置为离职，不可登录</div>
        <div>2.合并账号后，将与该手机账号绑定的用户与其他成员用户信息合并</div> -->
      </view>
    </u-modal>

    <u-action-sheet
      :actions="leavedAddDialogList"
      :show="leavedAddDialogActionSheet"
      @select="leavedAddDialogActionSheetClick"
      cancelText="取消"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @close="leavedAddDialogActionSheet = false"
    ></u-action-sheet>

    <!-- 离职新增二次提示 -->
    <u-modal
      :show="askLeavedAddDialog"
      title="温馨提示"
      @cancel="askLeavedAddDialog = false"
      :showCancelButton="true"
      @confirm="submit('leavedAdd')"
      :async-close="true"
    >
      <view class="confirm-panel">
        <span class="red">强制新增</span>
        后，保留当前登录账号，该手机号码下的其他账号全部失效，不可登录，请谨慎选择。
      </view>
    </u-modal>

    <!-- 合并账号二次提示 -->
    <u-modal
      :show="askMergeDialog"
      title="温馨提示"
      @cancel="askMergeDialog = false"
      :showCancelButton="true"
      @confirm="submit('merge')"
      :async-close="true"
    >
      <view class="confirm-panel">
        <span class="red">合并账号</span>
        后，该手机号码下所有已激活的账号均可切换并能正常使用，账号姓名、电话及密码可统一，不影响各账号下的客户数据、权限信息。
      </view>
    </u-modal>
  </view>
</template>

<script>
import { getUserPhoneNumberByCode, jumpTo } from '@/utils/uniapi'
import { mapActions } from 'vuex'
import { ACCESS_TOKEN } from '@/utils/_var'

export default {
  data() {
    return {
      isLoadEnd: false,
      countdown: 0,
      userMobile: '',
      authenticationCode: '',
      loading: false,
      token: '',
      confirmDialogShow: false,
      accountInfo: null,
      repeatList: [],
      mergeDialog: false,
      leavedAddDialog: false,
      leavedAddDialogActionSheet: false,
      leavedAddDialogList: [{ name: '合并用户' }, { name: '强制新增' }],
      askMergeDialog: false,
      askLeavedAddDialog: false,
      repeatMobileCode: '',
      errorMsg: ''
    }
  },
  computed: {
    authenticationCodeSendDisabled() {
      const reg = /^1[3|4|5|6|7|8|9][0-9]\d{8}$/ //判断手机正则
      return !reg.test(this.userMobile) // 手机号按照模板
    },
    disabled() {
      return (
        this.userMobile === '' || // 手机不为空
        this.authenticationCode === '' || // 验证码不为空
        this.authenticationCodeSendDisabled
      )
    }
  },
  methods: {
    ...mapActions(['userInfoInit']),
    // 发送验证码
    async authenticationCodeSend() {
      if (this.countdown > 0 || this.authenticationCodeSendDisabled) {
        return false
      }
      this.countdown = 60 // 阻止双重点击
      const { status } = await this.$http(
        'common/sendSmsCode',
        {
          type: 'mobile', // 验证码类型
          userMobile: this.userMobile // 手机号
        },
        { headers: { 'Oauth2-AccessToken': this.token } }
      )
      if (status) {
        this.$Toast('验证码已发送!')
        // this.countdown = 60; // 提前
        const countdownNext = () =>
          setTimeout(() => {
            if (--this.countdown > 0) {
              countdownNext()
            }
          }, 1000)
        countdownNext()
      } else {
        this.countdown = 0
        this.$Toast('验证码发送失败!')
      }
    },
    // 检查账号是否手机号重复
    async checkRepeatAccountActivatedByMobile() {
      const { status, data, message } = await this.$http(
        'user/checkRepeatAccountActivatedByMobile',
        {
          mobile: this.userMobile,
          authenticationCode: this.authenticationCode
        },
        { headers: { 'Oauth2-AccessToken': this.token } }
      )
      if (status) {
        this.repeatList = data.repeatAccountList || []
        this.repeatMobileCode = data.repeatMobileCode // 记录校验的编码在激活的时候使用
        if (this.repeatList.length) {
          // 存在重复手机号的账号
          // 判断跨组织合并
          const accountInfo = this.accountInfo
          const orgNoList = this.repeatList.reduce(
            (previousValue, currentValue) => {
              return previousValue.includes(currentValue.orgNo.toUpperCase())
                ? previousValue
                : previousValue.concat([currentValue.orgNo.toUpperCase()])
            },
            [accountInfo.orgNo.toUpperCase()]
          )
          // console.log('orgNoList', orgNoList)
          if (orgNoList.length === 1) {
            // 同商场账号， 问是否合并 merge
            this.mergeDialog = true
          } else if (orgNoList.includes('OPPEIN.COM')) {
            // 手机号码重复性校验时，集团组织（oppein.com）不参与跨组织重复性校验
            this.mergeDialog = true
          } else {
            // 跨商场多账号， 问合并还是离职新增 leavedAdd
            this.leavedAddDialog = true
          }
        } else {
          // 没有重复
          this.submit('normal')
        }
      } else {
        this.$Toast(message || '校验重复手机号失败')
      }
    },
    // 询问是合并还是离职新增
    leavedAddDialogActionSheetClick({ name }) {
      this.leavedAddDialogActionSheet = false
      // const name = this.leavedAddDialogList[index].name
      if (name === '合并用户') {
        this.leavedAddDialog = false
        this.askMergeDialog = true
      } else if (name === '强制新增') {
        this.askLeavedAddDialog = true
        this.leavedAddDialog = false
      }
    },
    // 激活操作
    async submit(type) {
      if (this.disabled || this.loading) {
        return false
      }
      this.loading = true
      // const mtdsInfo = this.$store.getters.getHybridAppData.mtdsInfo;
      this.confirmDialogShow = false
      const { status, message } = await this.$http(
        'user/updateAccountActivatedStatus',
        {
          type,
          mobile: this.userMobile,
          authenticationCode: this.authenticationCode,
          repeatMobileCode: this.repeatMobileCode
        },
        { headers: { 'Oauth2-AccessToken': this.token } }
      )
      this.mergeDialog = false
      this.leavedAddDialog = false
      this.askMergeDialog = false
      this.askLeavedAddDialog = false
      if (status) {
        this.repeatMobileCode = ''

        // this.environmentInfo.isApp && (await this.$hybrid.getCurrentUser(this))
        // uni.showModal({
        //   title: '温馨提示',
        //   content: '您的账号已验证成功，请重新登录后开始使用导购工具处理业务吧！',
        //   confirmText: '去登录',
        //   showCancel: false,
        //   complete: () => {
        //     jumpTo({ name: 'login', type: 'reLaunch' })
        //   }
        // })
        this.$Toast('您的账号已验证成功!')
        setTimeout(async () => {
          if (this.token) {
            this.$store.commit('setToken', this.token)
            this.$storage.setItem(ACCESS_TOKEN, this.token)
            await this.userInfoInit()
          }
          // 强制跳转首页
          jumpTo({ name: 'home', type: 'reLaunch' })
        }, 2000)
      } else {
        this.$Toast(message || '激活失败')
      }
      this.loading = false
    },
    async getPhoneNumber(res) {
      console.log('getPhoneNumber', res)
      const code = res.detail.code
      const { status, data, message } = await getUserPhoneNumberByCode(code)
      if (status) {
        this.userMobile = data
      } else {
        this.$Toast(message || '获取手机号失败')
      }
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }
      const { status, data } = await this.$http(
        'user/getAccountLoginVerify',
        {},
        {
          headers: {
            'Oauth2-AccessToken': this.token
          }
        }
      )
      this.isLoadEnd = true
      if (status) {
        this.accountInfo = data
        this.userMobile = data.mobile || ''
      } else {
        this.errorMsg = '此激活链接已失效，请联系系统管理员重新发送'

        // 强制跳转首页
        jumpTo({ name: 'home', type: 'reLaunch' })
      }
    }
  },
  async onLoad(query) {
    this.token = query.token
    this.initStart()
  }
}
</script>
<style>
page {
  background-color: #fff;
  height: 100%;
}
</style>
<style lang="scss" scoped>
.op-login {
  &-container {
    width: 100%;
    overflow: hidden;
    position: relative;
  }

  &-bg {
    position: absolute;
    width: 100%;
    height: 70vh;
    background-color: #4378ff;
    top: 0;
    left: 0;
    z-index: -1;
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
  &-info-logo2 {
    width: 160rpx;
    height: 160rpx;
    background-color: #ffffff;
    border-radius: 32rpx;
  }
  // &-info-logo {
  //   width: 100rpx;
  //   height: 100rpx;
  //   background-color: #ffffff;
  //   border-radius: 21rpx;
  // }
  &-info-title {
    font-size: 60rpx;
    font-weight: bold;
    line-height: 1;
    color: #fff;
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
}

.info_form {
  background-color: #fff;
  border-radius: 24rpx;
  .cell {
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: relative;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 32rpx;
    padding: 0 30rpx;
    &:not(:last-child):after {
      content: '';
      display: block;
      position: absolute;
      left: 30rpx;
      right: 0;
      bottom: 0;
      border-bottom: 1rpx solid #eee;
    }
    .label {
      color: #666;
    }
    .value {
      color: #333;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
}

.input_form {
  background-color: #fff;
  border-radius: 36rpx;
  padding: 60rpx;
  .cell {
    position: relative;
    margin-bottom: 40rpx;
    &:not(:last-child):after {
      content: '';
      display: block;
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      border-bottom: 1rpx solid #eee;
    }
  }
  .value {
    height: 90rpx;
    line-height: 90rpx;
  }
}

.authenticationCode {
  line-height: 60rpx;
  height: 60rpx;
  font-size: 24rpx;
  color: #666666;
  white-space: nowrap;
  &_disabled {
    opacity: 0.5;
  }
  &_ready {
    color: #4367ff;
  }
}

.confirm-panel {
  padding: 20rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  text-indent: 2em;
  max-height: 40vh;
  overflow: auto;
}
.red {
  color: red;
}
.repeatList .item {
  text-indent: 0;
  font-size: 24rpx;
  height: 48rpx;
  border-bottom: 1rpx solid #eee;
  display: flex;
  align-items: center;
  line-height: 24rpx;
  margin: 12rpx 0;
}
</style>

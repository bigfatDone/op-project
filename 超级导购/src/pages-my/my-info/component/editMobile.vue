<template>
  <view class="op_main2 op-bg-color op_min_height100" style="margin-top: 8px">
    <view class="input-container op-flex">
      <view class="cell-panel">
        <u-input
          class="cell_input op-m-l-20 op-font-40"
          type="number"
          placeholder="请输入手机号码"
          v-model="userMobile"
          :border="false"
          :maxlength="11"
          clearable
          disabledColor="#ffffff"
        ></u-input>
        <view class="cell_code">
          <button
            :class="['btn', countdown === 0 && 'btn_ready', authenticationCodeSendDisabled && 'btn_disabled']"
            tyle="button"
            @click="authenticationCodeSend"
          >
            {{ countdown === 0 ? '获取验证码' : countdown + 's后重新获取' }}
          </button>
        </view>
      </view>
      <view class="cell-panel" style="border-top: 1rpx solid #e4e7ed">
        <u-input
          class="edit-container-item op-m-l-20 op-font-40"
          type="number"
          v-model="authenticationCode"
          placeholder="请输入验证码"
          :border="false"
          clearable
        ></u-input>
      </view>
    </view>
    <u-button
      text="确认修改"
      shape="circle"
      color="linear-gradient(to right, #4378ff 0%, #2F80ED 100%)"
      :custom-style="{ marginTop: '30px', width: '355px' }"
      :disabled="disabled || loading"
      @click="checkIsAdminAccount"
    ></u-button>

    <!-- admin修改手机号判断面板 -->
    <u-popup :show="adminConfirmDialogShow" mode="center">
      <div class="adminConfirmDialog">
        <div class="title">重要提示：该企微管理员是否更换人员?</div>
        <u-button class="btnYes" @click="adminSubmit('2')">是，更换企微管理员！</u-button>
        <u-button class="btnNormal" @click="adminSubmit('1')">否，日常手机变更</u-button>
        <div class="tips">
          <u-icon name="warning-fill" color="red" size="28"></u-icon>
          <span>一年最多操作日常手机号码变更三次</span>
        </div>
      </div>
    </u-popup>

    <!-- 询问是否合并 -->
    <u-modal
      :show="mergeDialog"
      title="温馨提示"
      @cancel="mergeDialog = false"
      :showCancelButton="true"
      @confirm="submit('merge')"
      :async-close="true"
    >
      <view class="confirm-panel">
        <div class="repeatList">
          <div class="item" v-for="item in oldList" :key="item.id">
            {{ item.name }} {{ item.orgNo }} {{ item.departmentName }} {{ item.positionTypeName || item.positionName }}
          </div>
        </div>
        以上账号的手机号码{{ userMobile }}已在组织内存在账号，请确认是否与该手机号码的账号合并
        <div class="repeatList">
          <div class="item" v-for="item in repeatList" :key="item.id">
            {{ item.name }} {{ item.departmentName }} {{ item.positionTypeName || item.positionName }}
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
      <view class="confirm-panel">
        <div class="repeatList">
          <div class="item" v-for="item in oldList" :key="item.id">
            {{ item.name }} {{ item.orgNo }} {{ item.departmentName }} {{ item.positionTypeName || item.positionName }}
          </div>
        </div>
        以上账号的手机号码{{ userMobile }}与以下组织内成员的手机号重复了，请确认需复制账号或强制新增账号？
        <div class="repeatList">
          <div class="item" v-for="item in repeatList" :key="item.id">
            {{ item.name }} {{ item.orgNo }} {{ item.departmentName }} {{ item.positionTypeName || item.positionName }}
          </div>
        </div>
        <!--
        <div>1.强制新增后，该手机账号绑定的原账号将置为离职，不可登录</div>
        <div>2.合并账号后，将与该手机账号绑定的用户与其他成员用户信息合并</div> -->
      </view>
    </u-modal>

    <!-- 选择合并或离职新增 -->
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
import Vue from 'vue'
import { getOauth2AccessToken } from '@/utils/tools.js'
import { mapActions, mapGetters } from 'vuex'

export default Vue.extend({
  data() {
    return {
      userMobile: '',
      token: '',
      isLoadEnd: 0,
      countdown: 0,
      authenticationCode: '',
      loading: false,
      adminConfirmDialogShow: false,
      accountInfo: null,
      adminSubmitType: '',

      oldList: [],
      repeatList: [],
      mergeDialog: false,
      leavedAddDialog: false,
      leavedAddDialogActionSheet: false,
      leavedAddDialogList: [{ name: '合并用户' }, { name: '强制新增' }],
      askMergeDialog: false,
      askLeavedAddDialog: false,
      repeatMobileCode: '',
      oldUserMobile: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'environmentInfo']),
    disabled() {
      return (
        this.userMobile === '' || // 手机不为空
        this.authenticationCode === '' || // 验证码不为空
        this.submitType === '' || // 提交类型不为空
        this.authenticationCodeSendDisabled
      )
    },
    authenticationCodeSendDisabled() {
      const reg = /^1[3|4|5|6|7|8|9][0-9]\d{8}$/ // 判断手机正则
      return !reg.test(this.userMobile) // 手机号按照模板
    },
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    }
  },
  methods: {
    ...mapActions(['setUserLogout2', 'userInfoInit']),

    // 发送验证码
    async authenticationCodeSend() {
      if (this.countdown > 0 || this.authenticationCodeSendDisabled) {
        return false
      }
      if (this.oldUserMobile === this.userMobile) {
        this.showOldMobileBialog()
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
    async checkIsAdminAccount() {
      if (this.isGroupNotMarketingLine) {
        this.adminConfirmDialogShow = true
      } else {
        this.showConfirmDialog()
      }
    },
    // 检查账号是否手机号重复
    async checkRepeatModifyAccountByMobile() {
      const params = {
        mobile: this.userMobile,
        authenticationCode: this.authenticationCode,
        modifyMobileType: this.adminSubmitType === '2' ? 'adminTransfer' : 'normal'
      }
      const { status, data, message } = await this.$http('common/checkRepeatModifyAccountByMobile', params, {
        hasToast: false
      })
      if (status) {
        this.oldList = data.oldAccountList || []
        if (this.adminSubmitType === '2') {
          this.oldList = this.oldList.filter((x) => x.account === 'admin')
        }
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
        this.showToastDialog(message || '验证码发送失败!')
      }
    },
    async submit(type) {
      if (this.disabled || this.loading) {
        return false
      }
      this.loading = true
      const params = {
        type,
        modifyMobileType: this.adminSubmitType === '2' ? 'adminTransfer' : 'normal',
        mobile: this.userMobile,
        authenticationCode: this.authenticationCode,
        repeatMobileCode: this.repeatMobileCode
      }

      const { status, message } = await this.$http('common/modifyAccountMobile', params)
      this.mergeDialog = false
      this.leavedAddDialog = false
      this.askMergeDialog = false
      this.askLeavedAddDialog = false
      if (status) {
        this.repeatMobileCode = ''
        //同步到名片
        this.updateBizcard()
        this.showReLoginDialog()
      } else {
        this.$Toast(message || '手机号修改失败')
      }
      this.loading = false
    },
    // admin选择操作
    async adminSubmit(type) {
      if (this.disabled) {
        return false
      }
      this.adminConfirmDialogShow = false
      this.adminSubmitType = type
      this.showConfirmDialog()
    },
    async confirmSubmitType(type) {
      this.submitType = type
      this.mergeDialog = false
      this.leavedAddDialog = false
      this.askMergeDialog = false
      this.askLeavedAddDialog = false

      // 发送验证码
      this.authenticationCodeSend()
    },
    showConfirmDialog() {
      uni.showModal({
        title: '温馨提示',
        content:
          '您确定更改MTDS账号手机号码吗？若坚持更改，更改完成后还需到企业微信更改至相同的手机号码，方可在企业微信中使用MTDS的应用，请谨慎操作',
        cancelText: '取消',
        confirmText: '确认',
        complete: async (res) => {
          if (res.confirm) {
            this.checkRepeatModifyAccountByMobile()
          }
        }
      })
    },
    // 询问是合并还是离职新增
    leavedAddDialogActionSheetClick({ name }) {
      this.leavedAddDialogActionSheet = false
      if (name === '合并用户') {
        this.leavedAddDialog = false
        this.askMergeDialog = true
      } else if (name === '强制新增') {
        this.askLeavedAddDialog = true
        this.leavedAddDialog = false
      }
    },
    /* 修改手机号同步到名片 */
    async updateBizcard() {
      if (!this.userMobile) {
        return false
      }
      const { status, message } = await this.$http('callingCard/updateBizcard', { mobile: this.userMobile })
      if (!status) {
        uni.showToast({ title: message || '名片保存失败', icon: 'none' })
        return false
      }
    },
    /* 退出登录 */
    showReLoginDialog() {
      uni.showModal({
        title: '温馨提示',
        content: '您的账号手机号已修改成功，请重新登录！',
        confirmText: '去登录',
        showCancel: false,
        complete: async () => {
          await this.setUserLogout2()
          this.loading = false
        }
      })
    },
    showToastDialog(msg) {
      uni.showModal({
        title: '温馨提示',
        content: msg,
        showCancel: false
      })
    },
    showOldMobileBialog() {
      uni.showModal({
        title: '温馨提示',
        content: '您当前输入的手机号是当前账号绑定的手机号，请重新输入手机号',
        showCancel: false
      })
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
        this.oldUserMobile = this.userMobile
      }
    },
    async onLoad() {
      this.token = getOauth2AccessToken()
      this.initStart()
    }
  }
})
</script>

<style lang="scss" scoped>
.input-container {
  flex-direction: column;
  width: 100%;
  margin: 5px 5px;
  box-sizing: border-box;
  background-color: #fff;
}

.cell-panel {
  display: flex;
  flex-direction: row;
  justify-content: center;
  text-align: center;
}
.cell_code {
  padding-top: 7px;
  padding-bottom: 6px;
  padding-left: 9px;
  padding-right: 14px;
  background-color: #fff;
  .btn {
    font-size: 24rpx;
    text-align: center;
    margin: 0;
    border-radius: 4rpx;
    background-color: #fff;
    color: #666666;
    white-space: nowrap;
    &_disabled {
      color: gray !important;
      opacity: 0.5;
      &::after {
        border-color: gray !important;
      }
    }
    &_ready {
      color: #5991f7;
      &::after {
        border-color: #5991f7;
      }
    }
  }
}

.submit_panel {
  bottom: 0;
  padding: 32rpx;
  .btn {
    background-color: rgb(197, 196, 196);
    color: #ffffff;
    border-radius: 40rpx;
    font-size: 30rpx;
    height: 68rpx;
    line-height: 68rpx;
    text-align: center;
    &:active {
      background-color: #5991f7;
    }
  }
}
.adminConfirmDialog {
  padding: 30rpx;
  .title {
    text-align: center;
    color: red;
    font-size: 28rpx;
    line-height: 64rpx;
  }
  .btnYes,
  .btnNormal {
    background: #ff8b15;
    color: #ffffff;
    border-radius: 7.5rpx;
    font-size: 30rpx;
    height: 80rpx;
    line-height: 80rpx;
    margin-bottom: 20rpx;
    &:active {
      opacity: 0.5;
    }
  }
  .btnNormal {
    background: #fff;
    color: #666;
    border-color: #ff8b15;
  }
  .tips {
    color: #666;
    font-size: 24rpx;
    text-align: center;
  }
}
.confirm-panel {
  padding: 20rpx;
  font-size: 24rpx;
  line-height: 36rpx;
  text-indent: 2em;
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
}
</style>

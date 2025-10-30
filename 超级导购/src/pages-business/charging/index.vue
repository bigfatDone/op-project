<!-- 系统升级通知（收费详情页面） -->
<template>
  <div class="safe-padding-bottom" style="position: relative">
    <view v-for="(item, pindex) in loopImageList" :key="pindex">
      <sl-image-custom :src="handlePath(item, 1024, true)" width="100%" mode="widthFix"></sl-image-custom>
    </view>
    <div class="price-place price-tips">
      <text>为持续赋能终端，{{ isRenewal ? '超级导购续费后，可继续享受集团补贴' : '超级导购会员可享首年开通优惠，集团大力补贴' }}</text>
      <text class="red">50%</text>
      <text>！经销商仅需承担</text>
      <text class="red">50%</text>
      <text>费用！采用先收后补方式，先从K3账户扣除</text>
      <text class="red">{{ price || '--' }}元</text>
      <text>，开通后商场所有账号均可使用终端营销系统所有功能模块。集团补贴费用</text>
      <text class="red">{{ allowance || '--' }}元</text>
      <text>将在扣款成功后次月返还到对应K3账户。</text>
      <text>点击</text>
      <text class="red">{{ chargingActionType === 'open' ? '确认' : '申请' }}{{ isRenewal ? '续费' : '开通' }}</text>
      <text>，提前锁定优惠！</text>
    </div>
    <div style="height: 130rpx"></div>
    <div
      v-if="orderSource === 'INVITE' || ['open', 'apply'].includes(chargingRole) || isRenewal"
      class="bottom-panel safe-padding-bottom op-bg-fff"
    >
      <div class="op-p-lg">
        <div class="btn" v-if="orderSource === 'INVITE'" @click="showInvitePopup = true">确认{{ isRenewal ? '续费' : '开通' }}</div>
        <div class="btn" v-else-if="chargingActionType === 'open'" @click="showPopup = true">确认{{ isRenewal ? '续费' : '开通' }}</div>
        <div class="btn" v-else-if="chargingActionType === 'apply'" @click="chargingApply">申请{{ isRenewal ? '续费' : '开通' }}</div>
      </div>
    </div>
    <u-popup
      :show="showInvitePopup"
      mode="center"
      round="16rpx"
      :closeable="true"
      :safeAreaInsetBottom="false"
      :zoom="false"
      @close="showInvitePopup = false"
      :closeOnClickOverlay="false"
    >
      <div class="description-popup">
        <div class="title op-m-b-lg">账号开通</div>
        <div class="form op-p-lg">
          <!-- 邀请开通填写 -->
          <div class="cell">
            <div class="label">商场组织编码</div>
            <input type="text" class="input" v-model="form.orgNo" placeholder="请输入商场组织编码" />
          </div>
          <div class="cell">
            <div class="label">开通人姓名</div>
            <input type="text" class="input" v-model="form.openByName" placeholder="请输入您的姓名" />
          </div>
          <div class="cell">
            <div class="label">开通人手机</div>
            <input type="text" class="input" v-model="form.openByMobile" placeholder="请输入您的手机号码" />
          </div>
          <div class="cell">
            <div class="label">手机验证码</div>
            <input type="text" class="input" v-model="form.authenticationCode" placeholder="输入验证码" />
            <div class="verification" :class="[verificationCd > 0 && 'disabled']" @click="sendVerificationCode">
              {{ verificationCd > 0 ? `等待${verificationCd}秒` : '获取' }}
            </div>
          </div>
        </div>
        <div class="read-tips op-m-b-lg op-flex op-flex-items-center" @click="agreeDescription = true">
          <u-icon
            :name="agreeDescription ? 'checkmark-circle-fill' : 'checkmark-circle'"
            :color="agreeDescription ? '#377ef6' : '#ddd'"
            size="32rpx"
          ></u-icon>
          <div class="op-m-x-sm">已阅读并同意</div>
          <div class="link" @click.stop="gotoDescription">《终端营销系统账号开通协议》</div>
        </div>
        <div class="btn" :class="[(!agreeDescription || !formVerify) && 'disabled']" @click="chargingRightNowInvite">确定</div>
      </div>
    </u-popup>
    <u-popup
      :show="showPopup"
      mode="center"
      round="16rpx"
      :closeable="true"
      :safeAreaInsetBottom="false"
      :zoom="false"
      @close="showPopup = false"
      :closeOnClickOverlay="false"
    >
      <div class="description-popup">
        <div class="title op-m-b-lg">账号开通</div>
        <div class="price-tips op-m-b-lg">请确认开通({{ userInfo.orgNo }})所有账号终端营销系统全年使用权限。</div>
        <div class="price-tips op-m-b-sm" v-if="isRenewal">本次续费使用期限：{{ renewalTimeLine }}。</div>
        <div class="read-tips op-m-b-lg op-flex op-flex-items-center" @click="agreeDescription = true">
          <u-icon
            :name="agreeDescription ? 'checkmark-circle-fill' : 'checkmark-circle'"
            :color="agreeDescription ? '#377ef6' : '#ddd'"
            size="32rpx"
          ></u-icon>
          <div class="op-m-x-sm">已阅读并同意</div>
          <div class="link" @click.stop="gotoDescription">《终端营销系统账号开通协议》</div>
        </div>
        <div class="btn" :class="[!agreeDescription && 'disabled']" @click="chargingRightNow">确定</div>
      </div>
    </u-popup>
  </div>
</template>
<script>
import { asyncdDelay, handlePath, formatDate } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import { Alert } from '@/utils/dialog'

export default {
  data() {
    return {
      orderSource: '',
      articleId: '',
      articleInfo: null,
      content: null,
      templateData: null,
      loopImageList: [],
      price: '',
      allowance: '',
      showPopup: false,
      showInvitePopup: false,
      form: {
        orgNo: '',
        openByName: '',
        openByMobile: '',
        authenticationCode: '',
        inviteId: ''
      },
      verificationCd: 0,
      agreeDescription: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingRole', 'chargingFnDisabled']),
    chargingActionType() {
      return this.$store.state.user.chargingObj.actionType
    },
    chargingExpireDt() {
      const e = this.$store.state.user.chargingObj.expireDt
      return !this.chargingFnDisabled && e ? e : null
    },
    isRenewal() {
      const oneDay = 24 * 60 * 60 * 1000
      return this.chargingExpireDt && this.chargingExpireDt - 30 * oneDay < new Date().getTime()
    },
    renewalTimeLine() {
      const nextYear = new Date(this.chargingExpireDt).getFullYear() + 1
      const nextYearTimming = new Date(this.chargingExpireDt).setFullYear(nextYear)
      const format = 'yyyy年MM月dd日'
      return formatDate(this.chargingExpireDt, format) + '-' + formatDate(nextYearTimming, format)
    },
    formVerify() {
      return (
        /^(s|S)\d{6}$/.test(this.form.orgNo) &&
        this.form.openByName &&
        /^\d{11}$/.test(this.form.openByMobile) &&
        this.form.authenticationCode
      )
    }
  },
  methods: {
    ...mapActions(['getChargingRole']),
    handlePath,
    async getArticleInfo() {
      this.loopImageList = '12345'.split('').map((i) => `/MTDS/sale-tool-frontend/images/softwarePay/${i}.jpg`)
    },
    // 获取软件支付价格
    async getPrice() {
      try {
        const { status, data, message } = await this.$http('home/softwarePay/queryPriceByOrgId', {
          orgId: this.userInfo.orgId
        })
        if (!status) {
          Alert(message || '价格获取失败', () => {
            this.$back()
          })
          return
        }
        this.price = data.price
        this.allowance = data.allowance
      } catch (error) {
        throw new Error(error)
      }
    },
    gotoDescription() {
      this.$jumpTo({ name: 'charging-description' })
      // this.agreeDescription = true
    },
    async getPayInvite() {
      try {
        const { status, data } = await this.$http('home/softwarePay/getPayInvite', {
          id: this.form.inviteId
        })
        if (!status) {
          return
        }
        if (data.linkStatus === 'invalid') {
          Alert('邀请链接失效', () => {
            this.$back()
          })
          return
        }
        this.price = data.orderAmount
        this.allowance = data.orderAmount / 2
      } catch (error) {
        throw new Error(error)
      }
    },
    // 发送邀请开通验证码
    async sendVerificationCode() {
      if (this.verificationCd > 0) {
        return
      }
      if (!/^\d{11}$/.test(this.form.openByMobile)) {
        return this.$Toast('请输入正确的手机号')
      }
      try {
        this.$showLoading()
        const { status, message } = await this.$http('home/softwarePay/sendMobileCode', {
          mobile: this.form.openByMobile
        })
        this.$hideLoading()
        if (!status) {
          this.$Toast(message || '发送失败')
          return
        }
        this.verificationCd = 60
        const verificationCdGoing = () => {
          if (this.verificationCd > 0) {
            setTimeout(() => {
              this.verificationCd--
              verificationCdGoing()
            }, 1000)
          }
        }
        verificationCdGoing()
      } catch (error) {
        throw new Error(error)
      }
    },
    // 邀请开通确定
    async chargingRightNowInvite() {
      if (!this.formVerify) {
        this.$Toast('请正确填写表单信息')
        return
      }
      if (!this.agreeDescription) {
        this.$Toast('请先阅读并同意《终端营销系统账号开通协议》')
        return
      }
      try {
        this.$showLoading()
        const { status, message } = await this.$http('home/softwarePay/inviteOpen', this.form)
        this.$hideLoading()
        if (!status) {
          this.$Toast(message || '操作失败')
          return
        }
        Alert('恭喜您，成功开通终端营销系统升级服务！', () => {
          this.$back()
        })
      } catch (error) {
        throw new Error(error)
      }
    },
    // 立即开通
    async chargingRightNow() {
      const text = this.isRenewal ? '续费' : '开通'
      if (!this.agreeDescription) {
        this.$Toast('请先阅读并同意《终端营销系统账号开通协议》')
        return
      }
      try {
        this.$showLoading()
        const { status, message } = await this.$http('home/softwarePay/open', {
          orderSource: this.orderSource
        })
        this.$hideLoading()
        if (!status) {
          this.$Toast(message || '操作失败')
          return
        } else {
          await this.getChargingRole()
          Alert(`恭喜您，成功${text}终端营销系统升级服务！`, () => {
            this.$back()
          })
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    // 申请开通
    async chargingApply() {
      const text = this.isRenewal ? '续费' : '开通'
      try {
        this.$showLoading()
        const { status, message } = await this.$http('home/softwarePay/apply')
        if (!status) {
          this.$hideLoading()
          this.$Toast(message || '操作失败')
          return
        } else {
          const { data } = await this.$http('common/selectAccountListByIdList', {
            orgId: this.userInfo.orgId,
            account: 'admin',
            positionType: 'sysmanager'
          })
          this.$hideLoading()
          const { mobile } = data[0]
          const str = `恭喜您，已成功提交升级版账号${text}申请！请联系商场admin（${mobile}）审核确认。`
          Alert(str, () => {
            this.$back()
          })
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  },
  async onLoad(query) {
    // SUPER_GUIDE:超级导购 MTDS-APP:MTDS-APP MTDS_BACK:MTDS后台 INVITE:邀请开通
    const text = this.isRenewal ? '续费' : '开通'
    this.getArticleInfo()
    this.orderSource = query.orderSource || 'SUPER_GUIDE'
    if (this.orderSource !== 'INVITE') {
      while (!this.userInfo) {
        await asyncdDelay(100)
      }
      if (query.orgNo && query.orgNo !== this.userInfo.orgNo) {
        Alert(
          `申请${text}的组织编码(${query.orgNo})和当前登录账号的组织编码(${this.userInfo.orgNo})不一致，请先切换到对应商场的admin账号再从新打开链接`,
          () => {
            this.$jumpTo({ name: 'my-account' })
          },
          '切换账号'
        )
        return
      }
      const chargingRole = await this.getChargingRole()
      if (chargingRole === 'paid' && !this.isRenewal) {
        Alert('您的商场已购买过软件服务，请勿重复点击', () => {
          this.$back()
        })
        return
      }
      if (query.orgNo && this.chargingActionType === 'apply') {
        Alert(
          `当前账号无权限${text}服务，请切换到商场admin或其他有权限的账号进行${text}`,
          () => {
            this.$jumpTo({ name: 'my-account' })
          },
          '切换账号'
        )
        return
      }
      this.getPrice()
    } else {
      this.form.inviteId = query.id
      this.getPayInvite()
    }

    uni.$on('agreeDescription', () => {
      this.agreeDescription = true
    })
  },
  onUnload() {
    uni.$off('agreeDescription')
  }
}
</script>
<style scoped lang="scss">
.price-place {
  padding: 0 70rpx;
  top: 250rpx;
  z-index: 1;
  position: absolute;
}
.price-tips {
  font-size: 26rpx;
  line-height: 1.5;
  color: #769ec1;
  font-weight: 500;
  font-family: PingFang SC;
  font-style: italic;
  // text-align: center;
  .red {
    color: #ff7037;
  }
}
.bottom-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
}

.btn {
  height: 98rpx;
  line-height: 98rpx;
  text-align: center;
  border-radius: 50rpx;
  font-weight: 600;
  font-size: 28rpx;
  // background: linear-gradient(100deg, #377ef6 0%, #5bc7f9 100%);
  background: #4378ff;
  color: #fff;
  &.disabled {
    opacity: 0.3;
  }
}
.description-popup {
  width: 590rpx;
  padding: 24rpx;
  box-sizing: border-box;
  .title {
    height: 50rpx;
    line-height: 50rpx;
    font-family: PingFangSC-Medium;
    font-weight: 500;
    font-size: 36rpx;
    color: #333333;
    text-align: center;
  }
  .read-tips {
    font-size: 24rpx;
  }
  .link {
    color: #377ef6;
  }
  .cell {
    display: flex;
    align-items: center;
    margin-bottom: 12rpx;
  }
  .label {
    width: 150rpx;
    font-size: 24rpx;
    color: #333;
    margin-right: 16rpx;
  }
  .input {
    flex: 1;
    height: 80rpx;
    line-height: 80rpx;
    border-bottom: 1rpx solid #ddd;
  }
  .verification {
    font-size: 24rpx;
    line-height: 2;
    width: 130rpx;
    margin-left: 16rpx;
    color: #377ef6;
    border: 1rpx solid #377ef6;
    text-align: center;
    border-radius: 8rpx;
    &.disabled {
      opacity: 0.3;
    }
  }
}
</style>

<script>
import { isMobile } from '@/utils/validate.js'

export default {
  name: 'ConfirmIdentityWithPhoneModel',
  data() {
    return {
      show: false,
      showEditPhone: false,
      confirmCallback: null,
      cancelCallback: null,
      phone: null,
      signCustomerTel: null,
      subsidyOrderId: null
    }
  },
  methods: {
    showModal(subsidyOrderId, callbacks = [() => {}, () => {}]) {
      this.subsidyOrderId = subsidyOrderId
      if (callbacks && Array.isArray(callbacks)) {
        this.confirmCallback = callbacks[0]
        this.cancelCallback = callbacks[1]
      }
      this.getSignCustomerTel(subsidyOrderId)
      this.show = true
    },
    async getSignCustomerTel(subsidyOrderId) {
      const { status, data } = await this.$http('stateSubsidy/subsidyOrderTelGetSignCustomerTel', { subsidyOrderId }, { loading: true })
      if (!status) {
        return data
      }
      this.signCustomerTel = data
    },
    confirm() {
      if (typeof this.confirmCallback === 'function') {
        this.show = false
        this.confirmCallback()
      }
    },
    cancel() {
      this.show = false
      this.showEditPhone = true
    },
    async onConfirmEditPhone() {
      if (!isMobile(this.phone)) {
        return this.$Toast('请输入正确的手机号码')
      }
      this.showEditPhone = false
      this.show = false
      const { status, message } = await this.$http(
        'stateSubsidy/subsidyOrderTelUpdateCustomerTel',
        { subsidyOrderId: this.subsidyOrderId, newCustomerTel: this.phone },
        { loading: true }
      )
      if (!status) {
        return this.$Toast(message || '更新手机号失败')
      }
      console.log('新的手机号', this.phone)
      this.confirm()
    },
    onLastStep() {
      this.showEditPhone = false
      this.show = true
    },
    closeShow() {
      this.show = false
    },
    closeShowEditPhone() {
      this.showEditPhone = false
    }
  }
}
</script>

<template>
  <view>
    <u-modal
      :show="show"
      title="温馨提示"
      cancelText="修改手机号"
      confirmText="是的，确认签约"
      @confirm="confirm"
      @cancel="cancel"
      @close="closeShow"
      showCancelButton
      :closeOnClickOverlay="true"
    >
      <view class="slot-content">
        <view class="slot-title">
          请确认客户手机号：
          <span>{{ signCustomerTel }}</span>
        </view>
        <view class="slot-desc" style="color: red">1、手机号认证与客户真实姓名认证一致</view>
        <view class="slot-desc">2、能够收取短信验证码</view>
        <view class="tip" style="color: red">
          如上述无误，点击确认签约即可，如无法同时满足，则修改正确手机号。
          <br />
          该场景仅适用原客户手机号码注销,禁止代签!
        </view>
      </view>
    </u-modal>
    <u-modal
      :show="showEditPhone"
      title="更换签约手机号"
      cancelText="上一步"
      confirmText="是的，确认签约"
      @confirm="onConfirmEditPhone"
      @cancel="onLastStep"
      @close="closeShowEditPhone"
      showCancelButton
      :closeOnClickOverlay="true"
    >
      <view class="slot-content__form">
        <view>手机号码</view>
        <u--input v-model="phone" type="number" placeholder="请输入手机号！" clearable class="slot-input" />
      </view>
    </u-modal>
  </view>
</template>

<style scoped lang="scss">
.slot-title {
  font-size: 28rpx;
  color: #333333;
  span {
    font-weight: 600;
    font-size: 32rpx;
  }
}
.slot-desc {
  color: #333333;
  font-size: 24rpx;
}
.tip {
  font-size: 24rpx;
  color: #666666;
  margin-top: 48rpx;
}
.slot-content__form {
  padding: 48rpx 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24rpx;
}
</style>

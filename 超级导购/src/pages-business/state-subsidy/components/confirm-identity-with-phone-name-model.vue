<script>
import { isMobile } from '@/utils/validate.js'
import { mapGetters } from 'vuex'

export default {
  name: 'ConfirmIdentityWithPhoneNameModel',
  data() {
    return {
      show: false,
      showEditPhone: false,
      confirmCallback: null,
      cancelCallback: null,
      name: null,
      phone: null,
      signCustomerTel: null,
      subsidyOrderId: null,
      subsidyOrderInfo: null
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList']),
    hasNameModifyPermission() {
      return !!this.workPermissionsMapList['customer_name_modification']
    }
  },
  methods: {
    showModal(subsidyOrderInfo, callbacks = [() => {}, () => {}]) {
      this.subsidyOrderId = subsidyOrderInfo.id
      this.subsidyOrderInfo = subsidyOrderInfo
      if (callbacks && Array.isArray(callbacks)) {
        this.confirmCallback = callbacks[0]
        this.cancelCallback = callbacks[1]
      }
      this.getSignCustomerTel(subsidyOrderInfo.id)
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
      cancelText="修改签约信息"
      confirmText="是的，确认签约"
      @confirm="confirm"
      @cancel="cancel"
      @close="closeShow"
      showCancelButton
      :closeOnClickOverlay="true"
    >
      <view class="slot-content">
        <view style="margin-bottom: 24rpx">
          <view class="cell-item">请确认客户信息</view>
          <view class="cell-item">
            姓名：
            <span v-if="subsidyOrderInfo" style="font-weight: bold">{{ subsidyOrderInfo.customerName }}</span>
          </view>
          <view class="cell-item">
            手机号：
            <span style="font-weight: bold">{{ signCustomerTel }}</span>
          </view>
        </view>
        <view style="margin: 24rpx 0">
          <p style="color: red">1、手机号认证与客户真实姓名认证一致</p>
          <p>2、能够收取短信验证码</p>
          <p>3、如签约人与国补单客户不一致，则为代签。</p>
        </view>
        <view class="tip" style="color: red">如上述无误，点击确认签约即可，如无法同时满足，则修改正确手机号。</view>
      </view>
    </u-modal>
    <u-modal
      :show="showEditPhone"
      :title="`更换签约信息`"
      cancelText="上一步"
      confirmText="是的，确认签约"
      @confirm="onConfirmEditPhone"
      @cancel="onLastStep"
      @close="closeShowEditPhone"
      showCancelButton
      :closeOnClickOverlay="true"
      width="702rpx"
    >
      <view style="display: flex; flex-direction: column; gap: 24rpx; padding: 32rpx 0">
        <view class="slot-content__form" v-if="hasNameModifyPermission">
          <view class="slot-content__form-label">姓名</view>
          <u--input v-model="name" placeholder="请输入姓名！" clearable class="slot-input" />
        </view>
        <view class="slot-content__form">
          <view class="slot-content__form-label">手机号码</view>
          <u--input v-model="phone" type="number" placeholder="请输入手机号！" clearable class="slot-input" />
        </view>
        <view style="text-align: center; color: red; font-size: 24rpx;margin-top: 24rpx">签约人与国补单客户不一致，则为代签</view>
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
.slot-content {
  font-size: 24rpx;
}
.slot-content__form {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24rpx;
  &-label {
    font-size: 30rpx;
    width: 140rpx;
    text-align-last: justify;
    text-align: justify;
  }
}
</style>

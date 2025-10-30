<template>
  <u-popup
    :show="showPopup"
    mode="center"
    ref="Popup"
    round="12"
    @close="close"
    :safeAreaInsetBottom="false"
    closeable
    customStyle="zIndex:999"
  >
    <view class="popup-content">
      <u-form>
        <u-form-item label="关联客户" label-width="160rpx" label-align="center" borderBottom>
          <view class="user-info" v-if="customer" @click="selectCustomer">
            <span>{{ customer.customerName || customer.nickName || '' }}</span>
            <span class="number">{{ customer.customerTel || '' }}</span>
            <u-icon name="arrow-right" color="#999999" size="14"></u-icon>
          </view>
          <view class="no-user-info" v-else>
            <span class="placeholder" @click="selectCustomer">请选择关联客户</span>
            <u-icon name="arrow-right" color="#999999" size="14"></u-icon>
          </view>
        </u-form-item>
      </u-form>
      <u-button
        type="primary"
        @click="onConfirm"
        shape="circle"
        color="#3c5efe"
        size="small"
        :custom-style="{ marginTop: '40rpx', marginBottom: '50rpx' }"
        :loading="loading"
      >
        保存
      </u-button>
    </view>
  </u-popup>
</template>

<script>
// import { asyncRequest } from '@/services'
export default {
  name: 'AssociatePopup',
  props: {},
  data() {
    return {
      showPopup: false,
      schemeName: '',
      customer: null,
      buttonInfo: null,
      operationType: null,
      customerType: null,
      loading: false,
      defaultRelation: null
    }
  },
  methods: {
    show(params) {
      this.showPopup = true
    },
    close() {
      this.showPopup = false
      this.$emit('close')
    },
    selectCustomer() {
      uni.$on('on-selector-customer', (customer) => {
        if (customer && customer.selectDataList && customer.selectDataList[0]) {
          this.customer = customer.selectDataList[0]
          this.customerType = customer.type === 'serviceNo' ? 'customer' : 'potentialCustomer'
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single' } })
    },
    onConfirm() {
      if (this.loading) {
        return
      }
      if (!this.customer) {
        return
      }
      this.loading = true
      this.$emit(
        'confirm',
        {
          customerId: this.customer.customerId || this.customer.id,
          customerType: this.customerType
        },
        this.operationType
      )
      this.showPopup = false
      this.loading = false
    }
  }
}
</script>
<style>
.u-close {
  top: -100rpx;
}
</style>
<style lang="scss" scoped>
.title {
  text-align: center;
  padding: 30rpx;
  font-weight: 900;
}
.button-group {
  .op-flex-1 {
    line-height: 96rpx;
  }
  .op-flex-1:last-child {
    color: #3c5efe;
  }
}
.popup-content {
  padding: 0rpx 30rpx;
  padding-top: 80rpx;
  border-radius: 12rpx;
  overflow: hidden;
  .placeholder {
    color: #c0c4cc;
    margin-right: 10rpx;
  }
  .no-user-info {
    height: 60rpx;
    display: flex;
    justify-content: flex-end;
    align-items: center;
  }
  .user-info {
    display: flex;
    justify-content: flex-end;
    .number {
      color: #f0ad4e;
      margin-left: 15rpx;
    }
  }
}
</style>

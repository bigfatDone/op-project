<template>
  <view class="query-order-item" @tap="jumpPage">
    <view class="op-flex">
      <view class="op-list-item-group op-flex-xy-center" style="width: 80rpx; margin-bottom: 0" v-if="model !== 'none'">
        <view class="op-list-item-checkbox op-flex-xy-center" :class="{ active: item.checked }">
          <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
        </view>
      </view>
      <view class="op-flex-1">
        <view class="op-flex op-flex-y-center op-flex-between op-m-b-sm">
          <view>
            <view class="title op-color-333" @longpress="$copyText(item.productionOrderContractNo, '合同自编号')">
              {{ item.productionOrderContractNo || '传单后生成合同自编号' }}
            </view>
          </view>
          <view class="status">{{ item.statusName }}</view>
        </view>
        <view class="op-flex op-flex-y-center op-flex-between op-m-b-sm">
          <view class="op-flex op-flex-y-center">
            <u-icon name="account-fill" color="#999" size="36rpx"></u-icon>
            <view class="op-color-333 op-font-28 op-m-x-sm" @longpress="$copyText(item.customerName, '客户姓名')">
              {{ item.customerName }}
            </view>
            <view class="op-phone" @longpress="$copyText(item.customerTel, '客户手机号')" @tap="makePhoneCall(item.customerTel)">
              {{ item.customerTel }}
            </view>
            <sl-crm-tel-decrypt
              :tel="item.customerTel"
              :serviceId="item.serviceId"
              scene="customer_tel"
              @telDecrypt="telDecryptHandle"
            ></sl-crm-tel-decrypt>
          </view>
          <view>
            <text class="op-brand" :class="'op-' + item.brand"><text class="op-category" :class="'op-' + item.category"></text></text>
          </view>
        </view>
        <view class="op-m-b-sm"><u-line /></view>
        <view class="desc op-m-b-sm" @longpress="$copyText(item.no, '订单编号')">订单编号：{{ item.no || '暂无' }}</view>
        <view class="desc op-m-b-sm" @longpress="$copyText(item.syncDt ? $u.timeFormat(item.syncDt) : '', '最新传单时间')">
          最新传单时间：{{ item.syncDt ? $u.timeFormat(item.syncDt) : '暂无' }}
        </view>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    item: {
      type: Object,
      default: () => ({})
    },
    model: {
      type: String,
      default: 'none'
    }
  },
  methods: {
    // 拨打电话
    async makePhoneCall(tel) {
      if (!tel) {
        return
      }
      if (this.$u.test.mobile(tel)) {
        uni.makePhoneCall({
          phoneNumber: tel
        })
      } else {
        uni.showToast({
          title: '当前号码已加密',
          icon: 'none'
        })
      }
    },
    // 处理手机号解密
    telDecryptHandle(tel) {
      // 向父组件发送事件，让父组件更新数据
      this.$emit('telDecrypt', {
        id: this.item.id,
        customerTel: tel
      })
    },
    jumpPage() {
      if (this.model === 'none') {
        this.$jumpTo({
          name: 'order-query-detail',
          params: {
            id: this.item.id
          }
        })
      } else {
        const newValue = this.$deepClone(this.item)
        newValue.checked = !this.item.checked
        this.$emit('input', newValue)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.query-order-item {
  font-size: 28rpx;
  // line-height: 150%;
  background: #fff;
  margin: 0 24rpx 24rpx;
  padding: 24rpx;
  border-radius: 12rpx;

  .title {
    font-size: 26rpx;
    font-weight: 600;
  }
  .status {
    color: $u-primary;
    font-weight: 400;
    font-size: 30rpx;
    white-space: nowrap;
  }
  .no {
    font-weight: 400;
  }
  .desc {
    font-size: 24rpx;
    color: #666;
  }
  .op-list-item {
    box-shadow: 0px 0 6rpx 0px rgba(0, 0, 0, 0.1);
    padding: 24rpx;
    background-color: #fff;
    margin-bottom: 24rpx;
    border-radius: 6rpx;
    &-group {
      border-radius: 3px;
      overflow: hidden;
      margin-bottom: 24rpx;
      position: relative;
    }
    &-checkbox {
      width: 36rpx;
      height: 36rpx;
      background-color: transparent;
      border: 1px solid #c8c9cc;
      border-radius: 100%;
      &.active {
        background-color: #4367ff;
        border-color: #4367ff;
      }
    }
  }
}
</style>

<template>
  <view class="order-item">
    <view class="title-line">
      <view class="op-flex-1">
        <text class="order-item-name">{{ detail.customerName }}</text>
        <text class="order-item-tel">{{ detail.customerTel }}</text>
        <text class="order-item-days" v-if="['gaining', 'overtime'].includes(type)">({{ getDays(detail.createDt) }}天)</text>
      </view>
      <u-button
        v-if="type === 'gaining'"
        type="primary"
        shape="circle"
        :custom-style="{
          width: '144rpx',
          height: '64rpx',
          ineHeight: '64rpx',
          fontSize: '28rpx',
          background: '#4378FF'
        }"
        @click="handleGrabbing"
      >
        抢单
      </u-button>
    </view>
    <view class="content-line">
      客户地址：{{
        type === 'gaining' ? detail.customerRegionText || '' : `${detail.customerRegionText || ''}${detail.customerAddress || ''}`
      }}
    </view>
    <view class="content-line">客户门店：{{ detail.originalShopName }}</view>
    <view class="content-line">推送时间：{{ formatDate(detail.createDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
    <view v-if="type === 'gained'" class="op-flex op-flex-end">
      <u-button
        type="primary"
        shape="circle"
        :custom-style="{
          margin: 'unset',
          width: '170rpx',
          height: '64rpx',
          fontSize: '28rpx',
          background: '#4378FF'
        }"
        @click="toDetail"
      >
        查看客户
      </u-button>
    </view>
  </view>
</template>

<script>
import { formatDate } from '@/utils/tools'

export default {
  props: {
    type: {
      type: String,
      default: ''
    },
    detail: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {}
  },
  created() {},
  methods: {
    formatDate,
    getDays(dt) {
      const today = new Date()
      const specifiedDate = new Date(dt) // 指定日期
      const timeDiff = Math.abs(today.getTime() - specifiedDate.getTime()) // 时间差（毫秒）
      return Math.ceil(timeDiff / (1000 * 3600 * 24))
    },
    handleGrabbing() {
      this.$emit('grabbing')
    },
    toDetail() {
      this.$emit('toDetail')
    }
  }
}
</script>

<style lang="scss" scoped>
.order-item {
  &-name {
    margin-right: 12rpx;
    font-weight: bold;
    font-size: 36rpx;
    color: #333;
  }
  &-tel,
  &-days {
    font-size: 26rpx;
    color: #333;
    margin-right: 12rpx;
  }
}
.title-line {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10rpx;
  text {
    flex: 1;
  }
}
.content-line {
  margin-bottom: 10rpx;
  font-size: 24rpx;
  color: #666666;
}
</style>

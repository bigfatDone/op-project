<template>
  <view class="info-card-panel op-p-lg" v-if="detail && detail.isInfoDisclosed !== undefined">
    <view class="info-card op-flex op-flex-column">
      <view class="tips-name">
        {{ tipsText }}
      </view>
    </view>
  </view>
</template>
<script>
export default {
  props: {
    detail: {
      type: Object,
      default: null
    }
  },
  data() {
    return {}
  },
  computed: {
    tipsText() {
      return this.detail?.isInfoDisclosed === 1 ? '可向客户透露中介信息' : '不可向客户透露中介信息'
    }
  },
  methods: {}
}
</script>
<style lang="scss" scoped>
.info-card-panel {
  padding: 24rpx 24rpx 0rpx 24rpx !important;
  .info-card {
    background: #ffffff;
    border-radius: 16rpx;
    padding: 5rpx;
    .tips-name {
      text-align: center;
      font-size: 30rpx;
      color: red;
      line-height: 1.5;
      z-index: 1;
    }
  }
}
</style>

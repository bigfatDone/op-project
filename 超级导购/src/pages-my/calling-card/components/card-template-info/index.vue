<template>
  <view class="calling-card__card-template-info op-flex-x-center op-flex-column zindex10">
    <view class="name op-nowrap" style="max-width: 230rpx">{{ callingCardInfo.name || '请填写姓名' }}</view>
    <view class="position op-nowrap" style="max-width: 160rpx">{{ callingCardInfo.position || '请填写岗位' }}</view>
    <view class="tel op-m-t-lg">
      <view class="op-flex-y-center">
        <sl-icon name="dianhua" color="#fff" size="15"></sl-icon>
        <text style="font-size: 22rpx; font-weight: 400; color: #fff" class="op-m-l-10">{{ callingCardInfo.mobile || '-' }}</text>
      </view>
    </view>
    <view class="location op-m-t-10">
      <view class="op-flex-y-center">
        <sl-icon name="dianpufill" color="#fff" size="15"></sl-icon>
        <text style="font-size: 22rpx; font-weight: 400; color: #fff max-width: 300rpx" class="op-nowrap-2 op-m-l-10">
          {{ callingCardInfo.address || '-' }}
        </text>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  props: {
    // 模板信息
    callingCardInfo: {
      type: Object,
      default: null
    }
  },
  data() {
    return {}
  },
  computed: {},
  methods: {}
}
</script>
<style lang="scss" scoped>
.calling-card__card-template-info {
  height: 100%;
  .zindex10 {
    z-index: 10;
  }

  .name,
  .position,
  .tel,
  .location {
    color: #ffffff;
    font-weight: 400;
    line-height: 1;
  }
  .name {
    font-size: 32rpx;
    font-weight: 500;
  }
  .position {
    font-size: 24rpx;
    margin-top: 10rpx;
  }
  .tel {
    font-size: 22rpx;
  }
  .location {
    font-size: 22rpx;
  }
}
</style>

<template>
  <view :class="[styles.marginX ? 'op-p-x-lg' : '']" v-if="callingCardInfo && callingCardInfo.accountId">
    <view class="calling-card op-p-lg op-flex-xy-center op-flex-between">
      <sl-image-custom
        bgColor="#aeaeae"
        width="130rpx"
        height="130rpx"
        mode="aspectFill"
        :radius="5"
        :src="handlePath(callingCardInfo.avatar || DEFAULT_NO_DATA_IMAGE, '150')"
      ></sl-image-custom>
      <view class="calling-card-info op-m-l-lg" @click="$jumpTo({ name: 'calling-card-preview' })">
        <view class="name">{{ callingCardInfo.name }}</view>
        <view class="tel">电话：{{ callingCardInfo.mobile }}</view>
        <view class="address op-nowrap">地址：{{ callingCardInfo.address || '广州市白云区广花三路366号' }}</view>
      </view>
      <view class="calling-card-btn op-m-l-sm" @click="$jumpTo({ name: 'calling-card-preview' })">查看名片</view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

export default {
  name: 'DiscoveryCallingCard',
  props: {
    styles: {
      type: Object,
      default: () => ({})
    },
    callingCardInfo: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      handlePath,
      DEFAULT_NO_DATA_IMAGE
    }
  }
}
</script>

<style lang="scss" scoped>
.calling-card {
  border-radius: 16rpx;
  background: #fff;
  .calling-card-info {
    width: 330rpx;
    .name {
      font-size: 30rpx;
      padding-bottom: 6rpx;
      font-weight: 600;
      color: #333;
    }
    .tel,
    .address {
      font-size: 26rpx;
      font-weight: 400;
      color: #333;
    }
  }
  .calling-card-btn {
    width: 154rpx;
    line-height: 68rpx;
    background: #4378ff;
    border-radius: 68rpx;
    font-weight: 400;
    font-size: 28rpx;
    color: #fff;
    text-align: center;
  }
}
</style>

<template>
  <div class="production-group">
    <div class="title-panel">
      <image class="bg" :src="bgImage"></image>
      <div class="txt">{{ showSelectedWord ? '已选' : '' }}{{ group.groupName }}</div>
    </div>
    <div class="actions-panel" v-if="isEdit && actions.length">
      <div class="btn" v-if="actions.indexOf('delete') > -1" @click="$emit('delete', group)">
        <u-icon name="trash" size="40rpx" color="#616161"></u-icon>
      </div>
    </div>
    <div class="content">
      <div class="price-panel" v-if="group.price">
        <text class="add">+</text>
        <text class="price">{{ group.price }}</text>
        <text class="unit">元</text>
      </div>
      <slot></slot>
    </div>
  </div>
</template>
<script>
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-price-package`
const bgImage = `${imageOssPath}/shoppingcar-small-bg.png`
export default {
  props: {
    group: {
      type: Object,
      default: () => ({})
    },
    isEdit: {
      type: Boolean,
      default: false
    },
    actions: {
      type: Array,
      default: () => []
    },
    showSelectedWord: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      bgImage
    }
  }
}
</script>
<style scoped lang="scss">
.production-group {
  margin: 24rpx;
  padding-top: 19rpx;
  position: relative;
  .title-panel {
    position: absolute;
    width: 390rpx;
    height: 92rpx;
    top: 0;
    left: 50%;
    transform: translateX(-50%);
    .bg {
      position: absolute;
      width: 390rpx;
      height: 92rpx;
    }
    .txt {
      position: absolute;
      width: 390rpx;
      height: 92rpx;
      line-height: 92rpx;
      text-align: center;
      color: #fff;
      font-size: 32rpx;
      font-family: PingFang SC;
      font-weight: 600;
    }
  }
  .actions-panel {
    position: absolute;
    right: 24rpx;
    top: 40rpx;
  }
  .content {
    background-color: #fff;
    border-radius: 16rpx;
    padding: 97rpx 24rpx 24rpx;
  }
  .price-panel {
    text-align: center;
    margin-bottom: 24rpx;
  }
  .add {
    color: #616161;
    font-size: 36rpx;
    margin-right: 8rpx;
  }
  .price {
    color: #b7552c;
    font-size: 36rpx;
    // display: inline-block;
    // margin: 0 12rpx;
  }
  .unit {
    color: #616161;
    font-size: 24rpx;
  }
}
</style>

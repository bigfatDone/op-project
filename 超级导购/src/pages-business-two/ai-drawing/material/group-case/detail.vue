<template>
  <view class="group-case-detail">
    <view class="op-p-lg">
      <view class="detail-content">
        <sl-image-custom
          width="100%"
          height="100%"
          isPreview
          mode="aspectFit"
          :src="handlePath(image || DEFAULT_NO_DATA_IMAGE)"
        ></sl-image-custom>
      </view>
    </view>

    <!-- 底部操作区 -->
    <view class="detail-footer safe-padding-bottom op-p-lg">
      <view class="op-p-lg op-flex-xy-center op-flex-between op-bg-fff submit-btn-box">
        <view class="cancle-btn footer-btn" @click="returnChoose">重新选择</view>
        <view class="submit-btn footer-btn" @click="confirm">确认</view>
      </view>
    </view>
  </view>
</template>
<script>
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      image: '',
      type: 'group',
      DEFAULT_NO_DATA_IMAGE
    }
  },
  computed: {},
  methods: {
    handlePath,
    returnChoose() {
      this.$back()
    },
    confirm() {
      uni.$emit('on-selector-group-case', {
        image: this.image
      })
      this.$back(this.type === 'group' ? 2 : 3)
    }
  },
  onLoad(query) {
    this.image = query.image
    this.type = query.type
  }
}
</script>
<style lang="scss">
.detail-content {
  padding: 36rpx;
  background: #fff;
  border-radius: 16rpx;
  height: 60vh;
}
.detail-footer {
  position: fixed;
  width: 100%;
  bottom: 0;
  z-index: 9;
  box-sizing: border-box;
  .submit-btn-box {
    border-radius: 16rpx;
    width: 100%;
    box-sizing: border-box;
    .footer-btn {
      line-height: 74rpx;
      font-size: 32rpx;
      text-align: center;
      color: #fff;
      border-radius: 16rpx;
      width: 320rpx;
    }
    .submit-btn {
      color: #fff;
      background: #4378ff;
    }
    .cancle-btn {
      background: #fff;
      color: #666;
      border: 2rpx solid #ddd;
    }
  }
}
</style>

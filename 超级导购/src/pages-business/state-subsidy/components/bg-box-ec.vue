<template>
  <view class="state-subsidy" :style="activityBgRgba">
    <view class="state-subsidy__bg">
      <sl-image-custom
        width="100%"
        mode="widthFix"
        bgColor="transparent"
        :src="handlePath(activityImage, 1300)"
        :showError="false"
        :showLoading="false"
        :lazyLoad="false"
      ></sl-image-custom>
    </view>
    <div class="state-subsidy__box">
      <div class="state-subsidy__content">
        <slot></slot>
      </div>
    </div>
  </view>
</template>
<script>
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
import { handlePath, objectToStyle } from '@/utils/tools'
import env from '@/utils/env'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  props: {
    activityColor: {
      type: String,
      default: ''
    },
    activityImage: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      bgUrl: `${imageOssPath}/pages-business/zhengfubutie/bg.jpg?v=1`
    }
  },
  computed: {
    // 活动背景颜色
    activityBgRgba() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: `rgba(${r},${g},${b}, 0.1)`
      })
    }
  },
  methods: {
    handlePath
  }
}
</script>
<style lang="scss" scoped>
.state-subsidy {
  .state-subsidy__bg {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 1;
  }
  .state-subsidy__box {
    padding: 343rpx 24rpx 37rpx;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-flow: column;
    z-index: 2;
    position: relative;
  }
  .state-subsidy__content {
    background-color: #fff;
    border-radius: 16rpx;
    flex: 1;
    overflow: hidden;
  }
}
</style>

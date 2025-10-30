<template>
  <view class="f-img" :class="[styles.marginX ? 'op-p-x-lg' : '']" @click="handleSwiperClick(image)" v-if="imageValue">
    <view
      class="op-relative"
      :style="{
        'border-radius': styles.radius ? '16rpx' : '0',
        overflow: 'hidden',
        'padding-top': title.value && titleModel === 'style1' ? '14rpx' : 0
      }"
    >
      <view class="op-relative" v-if="title.value">
        <view class="left-title-1" v-if="titleModel === 'style1'">
          <text class="title">{{ title.value }}</text>
          <image class="logo" :src="zuoshangjiao"></image>
        </view>
        <view
          class="left-title-2"
          v-if="titleModel === 'style2'"
          :style="{ 'border-radius': styles.radius ? '16rpx' : '0', overflow: 'hidden' }"
        >
          <text class="title">{{ title.value }}</text>
        </view>
      </view>
      <view v-if="title.value && titleModel === 'style3'" class="left-title-3 op-flex-xy-center" :class="{ radius: styles.radius }">
        <text class="title">{{ title.value }}</text>
      </view>
      <view
        class="item-video op-flex-xy-center"
        v-if="imageValue && isVideo(imageValue)"
        :style="{ 'border-radius': styles.radius ? '16rpx' : '0' }"
      >
        <video objectFit="contain" :controls="true" :show-mute-btn="true" autoplay loop muted :src="imageValue" :style="itemStyle"></video>
      </view>
      <sl-image-custom
        v-else-if="imageValue"
        class="op-flex-1"
        :style="itemStyle"
        width="100%"
        :mode="imageHeight ? '' : 'widthFix'"
        :height="imageHeight ? imageHeight + 'rpx' : ''"
        :isPreview="false"
        :src="handlePath(imageValue, 800)"
        :radius="styles.radius ? '16rpx' : title.value && titleModel === 'style1' ? '16rpx 0 0' : '0'"
      ></sl-image-custom>
    </view>
  </view>
</template>

<script>
import { handlePath, isImage, isVideo, jumpToFindPage, objectToStyle } from '@/utils/tools'

export default {
  name: 'DiscoveryImg',
  props: {
    image: {
      type: Object,
      default: () => {
        return {}
      }
    },
    title: {
      type: Object,
      default: () => {
        return {}
      }
    },
    styles: {
      type: Object,
      default: () => {
        return {}
      }
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    },
    itemHeight: {
      type: [String, Number],
      default: ''
    }
  },
  data() {
    return {
      zuoshangjiao: handlePath('/MTDS/sale-tool-frontend/images/findpage/zuoshangjiao.png', 300, true)
    }
  },
  computed: {
    imageValue() {
      if (this.image.value && this.image.value.length) {
        const _imageValue = this.image.value[0]?.fullPath || this.image.value[0]?.ossKey || ''
        return _imageValue
      }
      return ''
    },
    imageHeight() {
      let itemHeight = this.itemHeight
      if (itemHeight && this.title.value && this.titleModel === 'style1') {
        itemHeight = itemHeight - 14
      }
      return itemHeight
    },
    titleModel() {
      return this.title?.model || ''
    },
    itemStyle() {
      let itemStyle = {}
      if (this.imageHeight) {
        itemStyle = { height: `${this.imageHeight}'rpx'` }
      } else {
        itemStyle = {
          width: '100%'
        }
      }
      return objectToStyle(itemStyle)
    }
  },
  methods: {
    handlePath,
    isImage,
    isVideo,
    handleSwiperClick(curItem) {
      jumpToFindPage(curItem, { selectBrand: this.selectBrand, mtdsUserId: this.mtdsUserId })
    }
  }
}
</script>

<style lang="scss" scoped>
.f-img {
  overflow: hidden;
  position: relative;
}
.left-title-1 {
  position: absolute;
  left: 0;
  top: -14rpx;
  z-index: 10;
  width: 230rpx;
  height: 84rpx;
  padding: 10rpx 24rpx;
  .title {
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
    text-shadow: 0 2rpx 4rpx #00000080;
  }
  .logo {
    width: 230rpx;
    height: 84rpx;
    position: absolute;
    left: 0;
    top: 0;
    z-index: -1;
  }
}
.left-title-2 {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  height: 120rpx;
  background-image: linear-gradient(180deg, #00000099 0%, #00000000 86%);
  padding: 24rpx;
  box-sizing: border-box;
  .title {
    color: #fff;
    font-size: 32rpx;
    font-weight: 500;
  }
}
.left-title-3 {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 80rpx;
  z-index: 10;
  background: rgba($color: #000000, $alpha: 0.3);
  box-sizing: border-box;
  backdrop-filter: blur(15rpx);
  &.radius {
    border-bottom-left-radius: 16rpx;
    border-bottom-right-radius: 16rpx;
  }
  .title {
    font-weight: 500;
    font-size: 28rpx;
    color: #ffffff;
    text-align: center;
  }
}
.item-video {
  width: 100%;
  height: 100%;
  background: #d8d8d8;
  overflow: hidden;
}
</style>

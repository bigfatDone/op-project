<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']">
    <view class="package-img-text op-p-lg">
      <div v-if="title.value" class="title op-m-b-lg op-p-y-lg" :style="titleStyle">
        {{ title.value }}
      </div>
      <sl-image-custom
        width="100%"
        mode="widthFix"
        :isPreview="true"
        v-if="imageValue"
        :src="handlePath(imageValue, 800)"
        :radius="imageStyle.radius ? '18rpx' : ''"
      ></sl-image-custom>
      <text decode v-if="text" class="text">{{ text.value }}</text>
    </view>
  </view>
</template>

<script>
import { handlePath, objectToStyle } from '@/utils/tools'
export default {
  name: 'PackageImg',
  props: {
    setting: {
      type: Object,
      default: () => ({})
    },
    title: {
      type: Object,
      default: () => ({})
    },
    text: {
      type: Object,
      default: () => ({})
    },
    image: {
      type: Object,
      default: () => ({})
    },
    imageStyle: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {}
  },
  computed: {
    titleStyle() {
      return objectToStyle({
        textAlign: this.title.titleTextAlign || 'left',
        fontSize: Number(this.title.titleFontSize || 32) + 'rpx'
      })
    },
    imageValue() {
      if (this.image.value && this.image.value.length) {
        return this.image.value[0]?.fullPath || this.image.value[0]?.ossKey || ''
      }
      return ''
    }
  },
  methods: {
    handlePath
  }
}
</script>

<style lang="scss" scoped>
.package-img-text {
  background-color: #fff;
  border-radius: 16rpx;
  .title {
    font-weight: 500;
    font-size: 32rpx;
    color: #333333;
    border-bottom: 1rpx solid #eee;
    margin-bottom: 24rpx;
  }
  .text {
    display: block;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    margin-top: 16rpx;
  }
}
</style>

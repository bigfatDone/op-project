<template>
  <view class="case-item" @click="hanaleItem(item)">
    <sl-image-custom :width="width" :height="height" :mode="mode" :radius="imgRadius" :src="coverImageUrl"></sl-image-custom>
  </view>
</template>

<script>
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
export default {
  props: {
    item: {
      type: Object,
      default: () => {}
    },
    imgRadius: {
      type: Number,
      default: 8
    },
    mode: {
      type: String,
      default: 'widthFix'
    },
    // 宽度，单位任意
    width: {
      type: [String, Number],
      default: '100%'
    },
    // 高度，单位任意
    height: {
      type: [String, Number],
      default: ''
    }
  },
  data() {
    return {}
  },
  computed: {
    // 封面图
    coverImageUrl() {
      const { url, coverImg, image } = this.item || {}
      if (!url && !coverImg && !image) {
        return DEFAULT_NO_DATA_IMAGE
      }
      return handlePath(url || coverImg || image)
    }
  },
  methods: {
    hanaleItem(item) {
      this.$emit('clickItem', item)
    }
  }
}
</script>

<style lang="scss" scoped>
.case-item {
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}
</style>

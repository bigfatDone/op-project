<template>
  <view class="package-item" @click="hanaleItem(item)">
    <sl-image-custom
      :width="width"
      :height="height"
      :mode="mode"
      :radius="imgRadius"
      :src="item.coverImage || DEFAULT_NO_DATA_IMAGE"
    ></sl-image-custom>
    <view class="package-item-title">
      {{ item.name }}
    </view>
  </view>
</template>

<script>
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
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
    customClick: {
      type: Boolean,
      default: false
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
    return {
      DEFAULT_NO_DATA_IMAGE
    }
  },
  methods: {
    hanaleItem(item) {
      if (this.customClick) {
        this.$emit('clickItem', item)
      } else {
        this.$jumpTo({
          name: 'package-custom',
          params: {
            packageId: item.id
          }
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.package-item {
  margin-bottom: 24rpx;
  background-color: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}
.package-item-title {
  padding: 24rpx 20rpx;
  font-weight: 400;
  font-size: 30rpx;
  color: #333333;
}
</style>

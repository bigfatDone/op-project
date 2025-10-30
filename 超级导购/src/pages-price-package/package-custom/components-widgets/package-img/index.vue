<template>
  <view class="package-img" :class="[imageStyle.marginX ? 'op-p-x-lg' : '']">
    <sl-image-custom
      width="100%"
      mode="widthFix"
      :isPreview="true"
      v-if="imageValue"
      :src="handlePath(imageValue, 800)"
      :radius="imageStyle.radius ? '16rpx' : ''"
    ></sl-image-custom>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
export default {
  name: 'PackageImg',
  props: {
    image: {
      type: Object,
      default: () => {
        return {}
      }
    },
    imageStyle: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {}
  },
  computed: {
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

<style lang="scss" scoped></style>

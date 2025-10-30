<template>
  <view class="pages-price-package__package-advantage">
    <sl-image-custom
      :lazyLoad="true"
      :showError="false"
      :showLoading="false"
      :src="imageConfig.advantage1"
      bgColor="transparent"
      width="100%"
      mode="widthFix"
    ></sl-image-custom>
    <sl-image-custom
      :lazyLoad="true"
      :showError="false"
      :showLoading="false"
      :src="imageConfig.advantage2"
      bgColor="transparent"
      width="100%"
      mode="widthFix"
    ></sl-image-custom>
  </view>
</template>

<script>
import { imageConfig } from '@/pages-price-package/static/config'
export default {
  data() {
    return {
      imageConfig
    }
  },
  methods: {}
}
</script>
<style lang="scss" scoped>
.pages-price-package__package-advantage {
  color: #333;
}
</style>

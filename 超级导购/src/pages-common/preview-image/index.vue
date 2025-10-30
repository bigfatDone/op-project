<template>
  <view>
    <sl-preview-image ref="previewImage" :opacity="1" :circular="true" :reduction="true" :imgs="images" :remove="remove"></sl-preview-image>
  </view>
</template>

<script>
export default {
  data() {
    return {
      image: '',
      images: [],
      remove: true
    }
  },
  mounted() {
    this.$refs.previewImage.open(this.image)
  },
  onLoad(query) {
    this.remove = !query?.remove === 'no'
    const data = uni.getStorageSync('previewImages') || []
    this.images = data.list
    this.image = data.path
  }
}
</script>

<style></style>

<template>
  <div class="main">
    <u-icon class="close" name="close" color="##ffffff" size="40" @click="$emit('close')"></u-icon>
    <div @click="$emit('close')"></div>
    <video autoplay :src="url" :controls="true"></video>
    <div @click="$emit('close')"></div>
  </div>
</template>

<script>
export default {
  name: 'PreviewVideo',
  props: {
    url: {
      type: String,
      default: ''
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  width: 100%;
  height: 100vh;
  background-color: #000000;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  position: relative;
  > div {
    flex: 1;
    width: 100%;
  }
  video {
    width: 100%;
  }
}
.close {
  top: 170rpx;
  right: 30rpx;
  color: #ffffff;
  position: absolute;
}
</style>

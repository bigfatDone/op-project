<template>
  <div class="default-loading">
    <van-loading color="#1989fa" />
  </div>
</template>

<script>
export default {
  name: 'Loading',
  data() {
    return {}
  },
}
</script>
<style lang="postcss" scoped>
.default-loading {
  @apply absolute left-0 right-0 h-full bg-black bg-opacity-0 flex justify-center items-center;
  z-index: 100;
}
</style>

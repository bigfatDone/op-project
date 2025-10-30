<template>
  <div class="vab-layout-main-page">
    <vab-tabs v-show="false" />
    <vab-app-main />
  </div>
</template>

<script lang="ts" setup>
defineOptions({
  name: 'VabLayoutMainPage',
})

defineProps({
  collapse: {
    type: Boolean,
    default: false,
  },
  fixedHeader: {
    type: Boolean,
    default: true,
  },
  showTabs: {
    type: Boolean,
    default: true,
  },
})
</script>

<style lang="scss" scoped>
.vab-layout-main-page {
  height: 100vh;
  overflow-y: auto;
}
</style>

<script setup lang="ts">
const colorMode = useColorMode()
const route = useRoute()
colorMode.preference = route.query.appCode as string || ""
</script>

<template>
  <div class="page">
    <slot></slot>
  </div>
</template>

<style scoped>
.page {
  @apply w-full h-screen;
}
</style>

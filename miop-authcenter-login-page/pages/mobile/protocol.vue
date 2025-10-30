<script setup lang="ts">
import {fetchArticle} from "~/composables/fetch";

definePageMeta({
  layout: false
})

const content = ref(null)

onMounted(async () => {
  const { status, data } =  await fetchArticle("1644266033689485313");
  console.log(status)
  console.log(data)
  content.value = data.content
})
</script>

<template>
  <div class="page">
    <van-nav-bar left-arrow
      @click-left="$router.back()" title="用户协议说明" />

    <div v-html="content" class="p-3"></div>
  </div>
</template>

<style lang="scss" scoped>
.page {
  @apply h-screen w-full bg-white;
}
</style>

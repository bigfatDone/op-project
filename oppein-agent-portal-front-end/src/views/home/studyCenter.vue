<!-- 学习中心页面 -->
<template>
  <div class="bg-[#fff] h-100vh">
    <div class="bg-[#fff] h-44px flex items-center relative content">
      <van-icon name="arrow-left" size="22" class="absolute left-16px" @click="pageBack" />
      <div class="text-center flex-1 pr-22px">学习中心</div>
    </div>
    <div class="grid grid-cols-4 gap-2 content-between p-5 pt-10px">
      <AppItem v-for="(appItem, appIndex) in studyApp" :key="appIndex" :appInfo="appItem"></AppItem>
    </div>
  </div>
</template>

<script lang="ts" setup>
import AppItem from './appEditItem.vue'
import { useUserStore } from '@/store/modules/user'
import { onMounted, ref, toRaw } from 'vue'

const userStore = useUserStore()

import { useRouter } from 'vue-router'
const router = useRouter()
let studyApp = ref([])
function pageBack() {
  router.back()
}
onMounted(() => {
  let data = JSON.parse(JSON.stringify(toRaw(userStore.menuList)))
  if (data.length > 0) {
    studyApp.value = data.filter(
      (list: { name: string; code: string }) => list.name === '学习中心' && list.code === 'level'
    )[0].children
  }
})
</script>

<style scoped></style>

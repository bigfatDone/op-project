<template>
  <div class="absolute top-0 right-0 w-38 h-14">
    <div class="text-right">
      <div
        v-if="showTips"
        class="relative align-top inline-block p-1 mt-2 text-xs text-oppein border-oppein border-1 rounded-[2px] bg-[#FFF0D6] bg-opacity-50 triangle-out triangle-in"
      >
        扫码登录更安全
      </div>
      <div
        @click="handleClick"
        class="align-top inline-block h-12 w-12 bg-contain cursor-pointer"
        :class="backgroundImg"
      ></div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useLoginStore } from '~~/stores/login'
const loginStore = useLoginStore()

const handleClick = () => {
  loginStore.changeQrcodeMode()
}
const showTips = computed(() => {
  return !loginStore.qrcodeMode
})
const backgroundImg = computed(() => {
  return loginStore.qrcodeMode ? 'bg-computer' : 'bg-qrcode'
})
</script>

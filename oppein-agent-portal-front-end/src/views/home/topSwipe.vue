<template>
  <div class="w-full max-pw top-0 fixed z-0">
    <van-swipe :autoplay="3000" lazy-render :show-indicators="false" class="w-full h-52">
      <van-swipe-item v-for="image in images" :key="image.src">
        <img :src="image.src" class="h-full object-cover" />
      </van-swipe-item>
    </van-swipe>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
interface image {
  name: string
  src: string
  url: string
}
const images = ref<image[]>([
  { name: '第一张图', src: `${import.meta.env.BASE_URL}image/banner.jpg`, url: '' },
])
</script>

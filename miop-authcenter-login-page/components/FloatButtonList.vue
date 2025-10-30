<template>
  <div class="float-buttons">
      <a :href="$assets.ChromeStandalone_60"
         class="chrome h-[80px] flex justify-center">
        <el-tooltip effect="dark" content="点击下载谷歌浏览器" placement="left-start">
          <img :src="$assets.chromeLogo" class="inline-block pb-1" alt="点击下载谷歌浏览器">
          <div class="text-xs border-t-1 border-gray-700 w-full font-semibold">谷歌浏览器</div>
        </el-tooltip>
      </a>
      <div class="ewm" @click="showModel=true">
        <el-tooltip effect="dark" content="点击打开MTDS APP下载二维码" placement="left-start" class="relative">
          <img :src="$assets.ewm" class="inline-block pb-1 w-[80px]">
          <div class="text-xs border-t-1 border-gray-700 w-full font-semibold">MTDS APP</div>
        </el-tooltip>
      </div>
    <MtdsAppModal v-model="showModel" />
  </div>
</template>

<script lang="ts" setup>
import {useNuxtApp} from "nuxt/app";
import { ElTooltip } from 'element-plus';

const showModel = ref(false)
const { $assets } = useNuxtApp()
</script>

<style lang="scss" scoped>
.float-buttons{
  @apply absolute bottom-[60px] flex items-end right-[80px]
  hover:transition hover:duration-150 hover:ease-in-out
  md:flex-row md:right-[80px]
  sm:flex-row sm:right-[80px]
  lg:flex-col lg:right-0
  2xl:right-0
  xl:right-0;
  z-index: 100;
}
.ewm{
  @apply block cursor-pointer w-[80px] bottom-5 bg-white rounded-md text-center bg-opacity-95 overflow-hidden
  mb-5 ml-5 md:mx-5  <md:w-[40px] <md:h-[40px]
  lg:mx-0
  sm:mx-5;
}
.ewm:hover span, .chrome:hover span{
  display: inline-block;
}
.chrome{
  @apply mb-5 cursor-pointer w-[80px]  bg-white rounded-md p-2 text-center bg-opacity-95 bottom-9
  <md:w-[40px] <md:h-[40px] md:right-0
  lg:right-0 lg:bottom-36;
}
</style>

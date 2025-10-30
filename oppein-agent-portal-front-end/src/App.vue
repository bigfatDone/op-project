<script setup lang="tsx">
import { onMounted } from 'vue'
import LoginLoading from '@/components/common/LoginLoading.vue'
import { routerLoginStatus } from './router/toLogin'

// 当前页面如果在iframe内，宽度自适应
onMounted(() => {
  const isInIframe = window.self !== window.top
  const containerDiv = document.getElementById('container')
  if (containerDiv && isInIframe) {
    containerDiv.style.width = '100%'
    containerDiv.style.maxWidth = '100%'
  }
})
</script>

<template>
  <div id="container" class="page-container">
    <div v-if="!routerLoginStatus">
      <LoginLoading></LoginLoading>
    </div>
    <router-view></router-view>
  </div>
</template>

<style scoped lang="postcss">
@import './assets/iconfont.css';
</style>

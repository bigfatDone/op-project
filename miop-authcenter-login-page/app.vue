<template>
  <div class='page-container page-container-bg' ref="el">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<script setup>
import {useTheme} from './composables/useTheme';
useTheme()
</script>
<style scoped>
.page-container{
  padding: 0;
  margin: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex: 1;
}
.bg{
  background-image: linear-gradient(to top, #f3e7e9 0%, #e3eeff 99%, #e3eeff 100%) !important;
}
</style>

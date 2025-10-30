<template>
  <div class="float-list">
   <float-item v-for="item of floatList" :img="item.img" :position="item.position"></float-item> 
  </div>
</template>
<script setup>
// 狗皮膏药组件
import FloatItem from './FloatItem.vue';
import { useLoginStore } from '~~/stores/login';
const loginStore = useLoginStore()

const floatList = ref([])
floatList.value = loginStore.clientConfig?.floatList || []
</script>
<style scoped>
.float-list {

}
</style>
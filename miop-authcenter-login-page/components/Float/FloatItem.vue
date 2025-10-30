<template>
  <div class="float-item" ref="itemRef" :style="position">
    <img :src="src" alt="" class="w-full h-full object-contain">
  </div>
</template>
<script setup>
import { useLoginStore } from '~~/stores/login';

const props = defineProps({
  img: String,
  position: {
    type: Object,
    default: () => ({
      width: '100px',
      height: '60px',
      right: 0,
      top: 0
    })
  }
})

const loginStore = useLoginStore()

const src = fullPathByOSS(`theme/${loginStore.loginQuery.theme}/${props.img}`)

</script>
<style scoped>
.float-item {
 @apply fixed 
}
</style>

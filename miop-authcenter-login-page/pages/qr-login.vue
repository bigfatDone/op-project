<template>
  <div class="qr-login">
    中转
  </div>
</template>
<script setup>
const { query } = useRoute()
onMounted(() => {
  if(query.urlScheme) {
    window.location.href = query.urlScheme
  }
})
</script>
<style>
.qr-login{}
</style>
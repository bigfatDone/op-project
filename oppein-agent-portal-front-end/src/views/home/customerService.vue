<!-- 客服组件 -->
<template>
  <div class="customerService fixed bottom-10 right-10 z-99" @click="goCustomerService">
    <i class="iconfont text-6xl relative icon-zaixiankefux text-[rgba(252,167,24,0.7)]"></i>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
const router = useRouter()
function goCustomerService() {
  router.push({
    name: 'iframePage',
    query: {
      href: 'https://u-w15018769046.dezhuyun.com/vHelp?token=qYbaIvEnEVfq&showChat=false&layout=true',
    },
  })
}
</script>
<style scoped></style>

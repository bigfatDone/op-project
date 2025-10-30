<!-- 客服组件 -->
<template>
  <div class="customerService fixed top-20 right-10 z-99" @click="goCustomerService">
    <i class="iconfont text-6xl relative icon-zaixiankefux text-[rgba(252,167,24,0.7)]"></i>
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { getToken } from '@/utils/browser'

const userStore = useUserStore()
const props = defineProps({
  searchValue: {
    type: String,
  },
})
const router = useRouter()
function goCustomerService() {
  const token = getToken()
  router.push({
    name: 'iframePage',
    query: {
      href: `https://u-w15018769046.dezhuyun.com/dzfront/web/vChat?token=yAfeqqjaQNje&showChat=true&layout=true&yunpaiQuest=true&sessionAsk=${props.searchValue}&oppeinToken=${token}&orgNo=${userStore.userInfo?.orgNo}&NAME=${userStore.userInfo?.name}&PHONE=${userStore.userInfo?.mobile}&oppeinUserId=${userStore.userInfo?.id}`,
    },
  })
}
</script>
<style scoped></style>

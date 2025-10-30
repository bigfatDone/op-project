<template>
  <PageWarp title="消息详情">
    <div class="px-3">
      <div class="text-lg text-center leading-12 text-black">{{ oriData.title }}</div>
      <p class="break-all" v-html="'&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;' + oriData.content"></p>
    </div>
  </PageWarp>
</template>
<script lang="ts" setup>
import { useRoute } from 'vue-router'
import { msgNoticeRead } from '@/api/home'
import { onMounted } from 'vue'
const route = useRoute()
const {
  query: { data },
} = route
const oriData: { [x: string]: string } = typeof data === 'string' ? JSON.parse(data) : {}
onMounted(() => {
  msgNoticeRead({ messageIds: [oriData.id] }).then(res => {
    if (res.status) {
      console.log(res.message)
    }
  })
})
</script>

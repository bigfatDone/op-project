<template>
  <PageWarp title="消息">
    <div class="p-3">
      <div
        v-for="(item, index) in msgList"
        :kay="index"
        @click="openMsgPage(item.url)"
        class="flex box-warp h-24 mb-4 p-3"
      >
        <van-badge :content="item.num" class="text-lg">
          <svg-icon :icon-class="item.svgIcon" :class="`${item.svgIcon} rounded-md`"></svg-icon>
        </van-badge>
        <div class="ml-3 flex-1">
          <div class="mb-1">{{ item.title }}</div>
          <div class="line-clamp-2 text-sm">{{ item.content }}</div>
        </div>
      </div>
    </div>
  </PageWarp>
</template>
<script lang="ts" setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getLatestMessage, getLatestTodo } from '@/api/home'

interface msgType {
  svgIcon: string
  title: string
  num: number
  content: string
  url: string
}
const msgList = reactive<msgType[]>([])
const router = useRouter()
function openMsgPage(url: string) {
  router.push({ path: url })
}

onMounted(() => {
  getLatestMessage().then(res => {
    if (res.status) {
      const data = res.data
      if (data.size > 0) {
        msgList.push({
          svgIcon: 'notice',
          title: '服务消息',
          num: data.size,
          url: './msgList',
          content: data.title,
        })
      }
    }
  })
  getLatestTodo().then(res => {
    if (res.status) {
      const data = res.data
      if (data.size) {
        msgList.push({
          svgIcon: 'todo',
          title: '待办事项',
          num: data.size,
          url: './toDoList',
          content: data.title,
        })
      }
    }
  })
})
</script>

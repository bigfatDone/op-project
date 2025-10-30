<template>
  <div class="flex" @click="openDetail">
    <svg-icon
      :icon-class="msgItem.svgIcon"
      :class="`${msgItem.svgIcon} rounded-md !text-4xl !p-2`"
    ></svg-icon>
    <div class="ml-3 flex-1">
      <div class="flex justify-between">
        <div class="font-normal">{{ msgItem.title }}</div>
        <div class="text-sm text-gray-400">{{ msgItem.time }}</div>
      </div>
      <span class="text-sm mt-1 text-gray-500 line-clamp-2">{{ msgItem.content }}</span>
    </div>
    <ToDoDetail ref="ToDoDetailRef" />
  </div>
</template>

<script lang="ts" setup>
import { useRouter } from 'vue-router'
import { message } from './module/home'
import ToDoDetail from '../message/toDoDetail.vue'
import { CarouselItem } from '@/api/home/module/getType'
import { ref } from 'vue'
const props = defineProps<{
  msgItem: message
}>()

const router = useRouter()
const ToDoDetailRef = ref()
const openDetail = () => {
  if (props.msgItem.title === '服务消息') {
    router.push({ path: '/msgDetail', query: { data: props.msgItem.oriData } })
  } else {
    const oriData: CarouselItem = JSON.parse(props.msgItem.oriData)
    if (oriData.sourceJson) {
      ToDoDetailRef.value.handleTodo(JSON.parse(oriData.sourceJson))
    }
  }
}
</script>
../message/toDoDetail

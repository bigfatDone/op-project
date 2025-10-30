<template>
  <div @click="openDetail" class="relative box-warp h-24 mb-4 p-3 pl-15">
    <svgIcon
      :icon-class="svg"
      :class="`${svg} rounded-md !text-4xl !p-2 absolute top-3 left-3`"
    ></svgIcon>
    <div class="pr-28 truncate relative w-full">
      {{ title }}
      <div class="absolute right-0 top-0 leading-6 text-sm text-gray-500">{{ time }}</div>
    </div>
    <div class="line-clamp-2 text-sm mt-1">{{ content }}</div>
  </div>
</template>
<script lang="ts" setup>
import { computed } from 'vue'
const props = defineProps<{
  title: string
  type?: string
  content: string
  time: string
  url?: string
  oriData: string
}>()
const svg = computed(() => {
  return props.type === 'TODO' ? 'todo' : 'notice'
})
const emit = defineEmits(['openDetail'])
function openDetail() {
  emit('openDetail', props.oriData)
}
</script>

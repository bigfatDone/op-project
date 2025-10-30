<template>
  <div class="chat-message">
    <div class="border border-gray-200 bg-white text-gray-600 overflow-hidden rounded-md p-4 my-2">
      <div class="text-sm mb-2 font-bold">猜你想问</div>
      <div>
        <div
          class="my-2 cursor-pointer border-b pb-1 hover:text-blue-400"
          @click="$emit('click', guess)"
          v-for="guess of guessList"
        >
          {{ guess }}
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
withDefaults(defineProps<{ guessList?: string[] }>(), {
  guessList: () => [
    '我要如何查询工厂订单进度？',
    '我要如何学习设计安装知识？',
    '2024年补贴如何申请？',
    '集团的点将资源如何申请？',
  ],
})
defineEmits(['click'])
</script>

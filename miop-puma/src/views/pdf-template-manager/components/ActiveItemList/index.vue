<script setup>
import { ref } from 'vue'
const emit = defineEmits(['item-click'])
const keyList = ref([
  {
    name: '商场编号',
    key: 'orgNo',
  },
  {
    name: '法人',
    key: 'faren',
  },
  {
    name: '特殊字段',
    key: 'gogogoo',
  },
])
function handleItemClick(item) {
  emit('item-click', item)
}
</script>

<template>
  <div>
    <div class="my-2">字段</div>
    <div>
      <span
        class="px-3 py-1 bg-blue-300 inline-block mr-2 cursor-pointer rounded-lg"
        v-for="item of keyList"
        :key="item.key"
        @click="handleItemClick(item)"
        >{{ item.name }}</span
      >
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps({
  title: String,
})
const text = ref('测试')
const nnnnn = ref('123123123fff')
</script>

<template>
  <div>
    {{ title }}
    {{ text }}
    {{ nnnnn }}
  </div>
</template>

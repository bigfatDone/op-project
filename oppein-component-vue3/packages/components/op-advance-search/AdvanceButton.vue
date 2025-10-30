<script setup lang=ts>
import { withDefaults } from 'vue'

withDefaults(defineProps<{
  text?: string
  dot?: boolean
}>(), {
  text: '高级搜索',
  dot: false,
})
</script>

<template>
  <el-badge :is-dot="dot">
    <el-button type="primary" plain>
      {{ text }}
    </el-button>
  </el-badge>
</template>

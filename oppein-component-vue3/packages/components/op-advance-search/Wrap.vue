<script lang="ts" setup>
import { ElCol, ElTooltip } from 'element-plus'

defineOptions({
  name: 'SearchItemWrap',
})

withDefaults(defineProps<{
  lg?: number
  md?: number
  sm?: number
  xl?: number
  content: string
}>(), {
  lg: 8,
  md: 24,
  sm: 24,
  xl: 6,
})
</script>

<template>
  <ElCol :lg="lg" :md="md" :sm="sm" :xl="xl" :xs="sm" class="remove-group" style="position:relative; margin-bottom: 0.25em;">
    <ElTooltip effect="dark" :content="content" placement="top">
      <slot />
    </ElTooltip>
  </ElCol>
</template>

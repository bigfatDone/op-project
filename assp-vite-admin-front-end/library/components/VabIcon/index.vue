<template>
  <!-- 如果是外部链接图片 -->
  <img v-if="isExternalLink" class="img-icon" :src="icon" />
  <!-- 如果是自定义SVG -->
  <svg v-else-if="isCustomSvg" aria-hidden="true" :class="iconClass">
    <use :xlink:href="`#vab-icon-${icon}`" />
  </svg>
  <!-- 默认为字体图标 -->
  <i
    v-else
    aria-hidden="true"
    :class="{
      [`ri-${icon}`]: true,
    }"
  />
</template>

<script setup lang="ts">
import { computed } from 'vue'

// 定义组件名称
defineOptions({
  name: 'VabIcon',
})

// 定义Props
interface Props {
  icon: string
  isCustomSvg?: boolean
  className?: string
}

const props = withDefaults(defineProps<Props>(), {
  isCustomSvg: false,
  className: '',
})

// 计算图标样式类名
const iconClass = computed(() => {
  return props.className ? `vab-icon ${props.className}` : 'vab-icon'
})

// 检查是否为外部链接
const isExternalLink = computed(() => {
  return /^(https?:|mailto:|tel:|\/\/)/.test(props.icon)
})

// 执行环境检查
</script>

<style scoped>
.vab-icon {
  /* 图标基础样式 */
}

.img-icon {
  /* 图片图标样式 */
}
</style>

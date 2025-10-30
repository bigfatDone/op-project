<script setup lang=ts>
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import { handleSrc } from '@oppein-component-plus/utils'
import { computed } from 'vue'
import ImageViewer from '../ImageViewer/image-viewer.vue'
import type { ComponentParams } from '../types'

const props = defineProps<PromiseComponentProps<unknown, [ComponentParams]>>()

const fileList = computed(() => props.args[0].fileList)

const urlList = computed(() => {
  return props.args[0].fileList.map(file => handleSrc(file))
})

const initialIndex = computed(() => props.args[0].initialIndex || 0)

function handleCloseImgPreview() {
  props.resolve(null)
}
</script>

<template>
  <ImageViewer :url-list="urlList" :file-list="fileList" :initial-index="initialIndex" @close="handleCloseImgPreview" />
</template>

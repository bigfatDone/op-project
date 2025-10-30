<template>
  <div :id="id" class="op-image-preview">
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
import ViewerJs from 'viewerjs'
import { onMounted, onUnmounted, ref, nextTick } from 'vue'

const props = defineProps({
  id: {
    type: String,
    default: 'preview',
  },
  options: {
    type: Object,
    default: () => ({}),
  },
})

const viewer = ref<any>(null)

const init = () => {
  nextTick(() => {
    const el = document.getElementById(props.id)
    const defaultOptions = {
      zIndex: 4000,
    }
    const options = Object.assign(defaultOptions, props.options)
    if (el) {
      if (viewer.value) {
        viewer.value.update()
      } else {
        viewer.value = new ViewerJs(el, options)
      }
    }
  })
}

onMounted(() => {
  init()
})

onUnmounted(() => {
  if (viewer.value) {
    viewer.value.destroy()
  }
})
</script>

<style lang="postcss">
@import '../../assets/viewer.css';
.viewer-title p {
  user-select: all;
  font-size: 14px;
}
.viewer-title p::selection {
  background-color: #fc9153;
}
</style>

<script setup>
import { useDraggable, useElementSize } from '@vueuse/core'
import { ref, reactive, computed, unref, toRefs } from 'vue'

const props = defineProps({
  x: {
    type: Number,
    default: 0,
  },
  y: {
    type: Number,
    default: 0,
  },
  boundingBox: {
    type: Object,
  },
})

const emit = defineEmits(['update-poi'])

const { boundingBox } = toRefs(props)
const dragItem = ref(null)
const handle = ref(null)
const content = ref(null)
useDraggable(dragItem, {
  handle,
  initialValue: {
    x: props.x,
    y: props.y,
  },
  onMove({ x, y }) {
    adjustedLeft.value = x - unref(boundingBox.value.left)
    adjustedTop.value = y - unref(boundingBox.value.top)
  },
  onEnd({ x, y }) {
    // TODO: 这里有个场景，如何监听resize事件
    emit('update-poi', { x, y, height: size.height })
  },
})
const adjustedLeft = ref(props.x)
const adjustedTop = ref(props.y)

const style = computed(() => {
  return {
    left: `${adjustedLeft.value}px`,
    top: `${adjustedTop.value}px`,
  }
})
const size = reactive(
  useElementSize(
    content,
    {
      width: 120,
      height: 80,
    },
    { box: 'border-box' }
  )
)
const text = computed(() => {
  return JSON.stringify(size)
})
</script>

<template>
  <div :style="style" class="absolute bg-red-200 z-10" ref="dragItem">
    <div class="relative leading-none">
      <div
        ref="handle"
        class="absolute top-0 left-0 w-full cursor-move"
        :style="{ height: `${size.height - 10}px` }"
      ></div>
      <textarea ref="content" class="p-0" disabled v-text="text"></textarea>
    </div>
  </div>
</template>

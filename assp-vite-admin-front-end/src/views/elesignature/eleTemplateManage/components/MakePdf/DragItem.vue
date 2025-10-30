<script setup lang="ts">
import { CircleCloseFilled } from '@element-plus/icons-vue'
import { useDraggable, useElementBounding, useElementSize } from '@vueuse/core'
import { computed, nextTick, onMounted, reactive, ref, toRefs, unref } from 'vue'

const props = defineProps(['poiItem', 'parentNode', 'scrollY', 'dragType'])
const emit = defineEmits(['update-poi', 'update-current', 'remove'])
const dragItem = ref(null)
const handle = ref(null)
const content = ref(null)
const { width, height } = useElementBounding(content as any)
const boundingBox = useElementBounding(props.parentNode)
const domx = props.dragType === 'signTime' ? props.poiItem.signTime.domx : props.poiItem.domx
const domy = props.dragType === 'signTime' ? props.poiItem.signTime.domy : props.poiItem.domy
useDraggable(dragItem as any, {
  handle: handle as any,
  initialValue: {
    x: domx,
    y: domy,
  },
  stopPropagation: true,
  preventDefault: true,
  onMove({ x, y }) {
    adjustedLeft.value = x - unref(boundingBox.left.value)
    adjustedTop.value = y - unref(boundingBox.top.value) + props.scrollY
  },
  onEnd({ x, y }, event) {
    // 点击时，xy坐标会出错
    // TODO: 这里有个场景，如何监听resize事件
    emit('update-poi', { x, y, height: size.height })
  },
})
const { poiItem } = toRefs(props)
const adjustedLeft = ref(0)
const adjustedTop = ref(0)

nextTick(() => {
  adjustedLeft.value = domx
  adjustedTop.value = domy
})

const style = computed(() => {
  return {
    left: `${adjustedLeft.value}px`,
    top: `${adjustedTop.value}px`,
  }
})
const size = reactive(
  useElementSize(
    content as any,
    {
      width: 120,
      height: 90,
    },
    { box: 'border-box' }
  )
)
const handleParamsName = () => {
  emit('update-current', {
    width: width.value,
    height: height.value,
  })
}
const remove = () => {
  emit('remove')
}
const getText = () => {
  if (props.dragType === 'signTime') {
    return props.poiItem.signTime.dateFormat
  } else if (props.dragType === 'sign') {
    return props.poiItem.signMainBody
  } else {
    return props.poiItem.paramsName
  }
}
onMounted(() => {
  const divBox = content.value
  let height = ''
  let width = ''
  let time: any = null
  const config = {
    attributes: true,
    childList: false,
    subtree: true,
    attributeFilter: ['style'],
    attributeOldValue: true,
  }
  const observer = new MutationObserver((mutationsList, observer) => {
    height = getComputedStyle(divBox as any).getPropertyValue('height')
    width = getComputedStyle(divBox as any).getPropertyValue('width')
    if (!time) {
      time = setTimeout(() => {
        emit('update-current', {
          width: Number(width.slice(0, -2)),
          height: Number(height.slice(0, -2)),
        })
        window.clearTimeout(time)
        time = null
      }, 500)
    }
  })
  observer.observe(divBox as any, config)
})
</script>

<template>
  <div ref="dragItem" class="dragItem" :style="style">
    <div class="handleBox" @click.stop.prevent="handleParamsName">
      <!--      <i class="remove el-icon-error" @click.stop.prevent="remove"></i>-->
      <el-icon class="remove" @click.stop.prevent="remove"><circle-close-filled /></el-icon>
      <div
        ref="handle"
        class="handleItem"
        :style="{
          height: `${Number(size.height) - 14}px`,
        }"
      ></div>
      <textarea
        ref="content"
        class="textareaBox"
        :class="{ activeTextArea: poiItem.isCurrent }"
        disabled
        :placeHolder="dragType.includes('sign') ? '请配置签章' : '请选择参数'"
        :style="{
          width: `${dragType === 'signTime' ? poiItem.signTime.width : poiItem.width}px`,
          height: `${dragType === 'signTime' ? poiItem.signTime.height : poiItem.height}px`,
          lineHeight: `${dragType === 'signTime' ? poiItem.signTime.height : poiItem.height}px`,
        }"
        v-text="getText()"
      ></textarea>
    </div>
  </div>
</template>
<style lang="scss" scoped>
.dragItem {
  position: absolute;
  z-index: 10;
  .handleBox {
    position: relative;
    line-height: 1;
    .remove {
      position: absolute;
      top: -4px;
      right: -4px;
      color: red;
      cursor: pointer;
    }
    .handleItem {
      position: absolute;
      top: 4px;
      left: 0;
      width: 100%;
      cursor: move;
    }
    .textareaBox {
      width: 100px;
      height: 20px;
      padding: 0;
      overflow: hidden;
      font-size: 12px;
      line-height: 20px;
      text-align: center;
      background-color: antiquewhite;
      // resize: horizontal;
    }
    .activeTextArea {
      background-color: var(--el-color-primary);
    }
  }
}
</style>

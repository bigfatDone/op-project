<script lang="ts" setup>
import {
  computed,
  effectScope,
  markRaw,
  nextTick,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue'
import { useEventListener } from '@vueuse/core'
import { throttle } from 'lodash-unified'
import { useLocale, useNamespace, useZIndex } from 'element-plus/es/hooks/index.mjs'
import { EVENT_CODE } from 'element-plus/es/constants/index.mjs'
import { keysOf } from 'element-plus/es/utils/index.mjs'
import ElTeleport from 'element-plus/es/components/teleport/index.mjs'
import { ElButton, ElIcon } from 'element-plus'
import { judgeSuffix, openPreview } from '@oppein-component-plus/utils'

import {
  ArrowLeft,
  ArrowRight,
  Close,
  Document,
  FullScreen,
  RefreshLeft,
  RefreshRight,
  ScaleToOriginal,
  ZoomIn,
  ZoomOut,
} from '@element-plus/icons-vue'
import type { CSSProperties } from 'vue'
import { imageViewerEmits, imageViewerProps } from './image-viewer'

import type { ImageViewerAction, ImageViewerMode } from './image-viewer'

defineOptions({
  name: 'OpFilePreview',
})

const props = defineProps(imageViewerProps)

const emit = defineEmits(imageViewerEmits)

const modes: Record<'CONTAIN' | 'ORIGINAL', ImageViewerMode> = {
  CONTAIN: {
    name: 'contain',
    icon: markRaw(FullScreen),
  },
  ORIGINAL: {
    name: 'original',
    icon: markRaw(ScaleToOriginal),
  },
}

const { t } = useLocale()
const ns = useNamespace('image-viewer')
const { nextZIndex } = useZIndex()
const wrapper = ref<HTMLDivElement>()
const imgRefs = ref<HTMLImageElement[]>([])

const scopeEventListener = effectScope()

const loading = ref(true)
const activeIndex = ref(props.initialIndex)
const mode = shallowRef<ImageViewerMode>(modes.CONTAIN)
const transform = ref({
  scale: 1,
  deg: 0,
  offsetX: 0,
  offsetY: 0,
  enableTransition: false,
})
const zIndex = ref(props.zIndex ?? nextZIndex())

const isSingle = computed(() => {
  const { urlList } = props
  return urlList.length <= 1
})

const isFirst = computed(() => {
  return activeIndex.value === 0
})

const isLast = computed(() => {
  return activeIndex.value === props.urlList.length - 1
})

const currentImg = computed(() => {
  return props.urlList[activeIndex.value]
})

const currentFile = computed(() => {
  return props.fileList[activeIndex.value]
})

const arrowPrevKls = computed(() => [
  ns.e('btn'),
  ns.e('prev'),
  ns.is('disabled', !props.infinite && isFirst.value),
])

const arrowNextKls = computed(() => [
  ns.e('btn'),
  ns.e('next'),
  ns.is('disabled', !props.infinite && isLast.value),
])

const imgStyle = computed(() => {
  const { scale, deg, offsetX, offsetY, enableTransition } = transform.value
  let translateX = offsetX / scale
  let translateY = offsetY / scale

  const radian = (deg * Math.PI) / 180
  const cosRadian = Math.cos(radian)
  const sinRadian = Math.sin(radian)
  translateX = translateX * cosRadian + translateY * sinRadian
  translateY = translateY * cosRadian - (offsetX / scale) * sinRadian

  const style: CSSProperties = {
    transform: `scale(${scale}) rotate(${deg}deg) translate(${translateX}px, ${translateY}px)`,
    transition: enableTransition ? 'transform .3s' : '',
  }
  if (mode.value.name === modes.CONTAIN.name) {
    style.maxWidth = style.maxHeight = '100%'
  }
  return style
})

function hide() {
  unregisterEventListener()
  emit('close')
}

function registerEventListener() {
  const keydownHandler = throttle((e: KeyboardEvent) => {
    switch (e.code) {
      // ESC
      case EVENT_CODE.esc:
        hide()
        break
      // SPACE
      case EVENT_CODE.space:
        toggleMode()
        break
      // LEFT_ARROW
      case EVENT_CODE.left:
        prev()
        break
      // UP_ARROW
      case EVENT_CODE.up:
        handleActions('zoomIn')
        break
      // RIGHT_ARROW
      case EVENT_CODE.right:
        next()
        break
      // DOWN_ARROW
      case EVENT_CODE.down:
        handleActions('zoomOut')
        break
    }
  })
  const mousewheelHandler = throttle((e: WheelEvent) => {
    const delta = e.deltaY || e.deltaX
    handleActions(delta < 0 ? 'zoomIn' : 'zoomOut', {
      zoomRate: props.zoomRate,
      enableTransition: false,
    })
  })

  scopeEventListener.run(() => {
    useEventListener(document, 'keydown', keydownHandler)
    useEventListener(document, 'wheel', mousewheelHandler)
  })
}

function unregisterEventListener() {
  scopeEventListener.stop()
}

function handleImgLoad() {
  loading.value = false
}

function handleImgError(e: Event) {
  loading.value = false
  ;(e.target as HTMLImageElement).alt = t('el.image.error')
}

function handleMouseDown(e: MouseEvent) {
  if (loading.value || e.button !== 0 || !wrapper.value)
    return
  transform.value.enableTransition = false

  const { offsetX, offsetY } = transform.value
  const startX = e.pageX
  const startY = e.pageY

  const dragHandler = throttle((ev: MouseEvent) => {
    transform.value = {
      ...transform.value,
      offsetX: offsetX + ev.pageX - startX,
      offsetY: offsetY + ev.pageY - startY,
    }
  })
  const removeMousemove = useEventListener(document, 'mousemove', dragHandler)
  useEventListener(document, 'mouseup', () => {
    removeMousemove()
  })

  e.preventDefault()
}

function reset() {
  transform.value = {
    scale: 1,
    deg: 0,
    offsetX: 0,
    offsetY: 0,
    enableTransition: false,
  }
}

function toggleMode() {
  if (loading.value)
    return

  const modeNames = keysOf(modes)
  const modeValues = Object.values(modes)
  const currentMode = mode.value.name
  const index = modeValues.findIndex(i => i.name === currentMode)
  const nextIndex = (index + 1) % modeNames.length
  mode.value = modes[modeNames[nextIndex]]
  reset()
}

function setActiveItem(index: number) {
  const len = props.urlList.length
  activeIndex.value = (index + len) % len
}

function prev() {
  if (isFirst.value && !props.infinite)
    return
  setActiveItem(activeIndex.value - 1)
}

function next() {
  if (isLast.value && !props.infinite)
    return
  setActiveItem(activeIndex.value + 1)
}

function handleActions(action: ImageViewerAction, options = {}) {
  if (loading.value)
    return
  const { minScale, maxScale } = props
  const { zoomRate, rotateDeg, enableTransition } = {
    zoomRate: props.zoomRate,
    rotateDeg: 90,
    enableTransition: true,
    ...options,
  }
  switch (action) {
    case 'zoomOut':
      if (transform.value.scale > minScale) {
        transform.value.scale = Number.parseFloat(
          (transform.value.scale / zoomRate).toFixed(3),
        )
      }
      break
    case 'zoomIn':
      if (transform.value.scale < maxScale) {
        transform.value.scale = Number.parseFloat(
          (transform.value.scale * zoomRate).toFixed(3),
        )
      }
      break
    case 'clockwise':
      transform.value.deg += rotateDeg
      emit('rotate', transform.value.deg)
      break
    case 'anticlockwise':
      transform.value.deg -= rotateDeg
      emit('rotate', transform.value.deg)
      break
  }
  transform.value.enableTransition = enableTransition
}

watch(currentImg, () => {
  nextTick(() => {
    const $img = imgRefs.value[0]
    if (!$img?.complete) {
      loading.value = true
    }
  })
})

watch(activeIndex, (val) => {
  reset()
  emit('switch', val)
})

onMounted(() => {
  registerEventListener()
  // add tabindex then wrapper can be focusable via Javascript
  // focus wrapper so arrow key can't cause inner scroll behavior underneath
  wrapper.value?.focus?.()
})

defineExpose({
  /**
   * @description manually switch image
   */
  setActiveItem,
})
</script>

<template>
  <ElTeleport to="body" :disabled="!teleported">
    <transition name="viewer-fade" appear>
      <div
        ref="wrapper"
        :tabindex="-1"
        :class="ns.e('wrapper')"
        :style="{ zIndex }"
      >
        <div :class="ns.e('mask')" @click.self="hideOnClickModal && hide()" />

        <!-- CLOSE -->
        <span :class="[ns.e('btn'), ns.e('close')]" @click="hide">
          <ElIcon>
            <Close />
          </ElIcon>
        </span>

        <!-- ARROW -->
        <template v-if="!isSingle">
          <span :class="arrowPrevKls" @click="prev">
            <ElIcon>
              <ArrowLeft />
            </ElIcon>
          </span>
          <span :class="arrowNextKls" @click="next">
            <ElIcon>
              <ArrowRight />
            </ElIcon>
          </span>
        </template>
        <!-- ACTIONS -->
        <div :class="[ns.e('btn'), ns.e('actions')]">
          <div :class="ns.e('actions__inner')">
            <ElIcon @click="handleActions('zoomOut')">
              <ZoomOut />
            </ElIcon>
            <ElIcon @click="handleActions('zoomIn')">
              <ZoomIn />
            </ElIcon>
            <i :class="ns.e('actions__divider')" />
            <ElIcon @click="toggleMode">
              <component :is="mode.icon" />
            </ElIcon>
            <i :class="ns.e('actions__divider')" />
            <ElIcon @click="handleActions('anticlockwise')">
              <RefreshLeft />
            </ElIcon>
            <ElIcon @click="handleActions('clockwise')">
              <RefreshRight />
            </ElIcon>
          </div>
        </div>
        <!-- FILE NAME -->

        <!-- CANVAS -->
        <div :class="ns.e('canvas')">
          <template v-for="(url, i) in urlList">
            <img
              v-if="judgeSuffix(url) === 'IMG'"
              v-show="i === activeIndex"
              :ref="(el) => (imgRefs[i] = el as HTMLImageElement)"
              :src="url"
              :style="imgStyle"
              :class="ns.e('img')"
              :crossorigin="crossorigin"
              @load="handleImgLoad"
              @error="handleImgError"
              @mousedown="handleMouseDown"
            >
            <video v-show="i === activeIndex" v-else-if="judgeSuffix(url) === 'VIDEO'" :src="currentImg" :class="ns.e('img')" controls :style="imgStyle">您的浏览器不支持视频播放</video>
            <audio v-show="i === activeIndex" v-else-if="judgeSuffix(url) === 'AUDIO'" :style="imgStyle" :class="ns.e('img')" controls>
              <source :src="url">
            </audio>
            <div v-show="i === activeIndex" v-else class="other-preview" :style="imgStyle">
              <ElIcon style="font-size: 48px;">
                <Document />
              </ElIcon>
              <div class="file-name">
                <div>
                  <span class="text">{{ currentFile.filename || currentFile.name }}</span>
                  <span>附件不支持直接预览</span>
                </div>
                <div style="text-align: center;">
                  <ElButton inline plain type="primary" @click="openPreview(currentFile)">
                    点击去预览
                  </ElButton>
                  <ElButton inline plain @click="hide()">
                    关闭
                  </ElButton>
                </div>
              </div>
            </div>
          </template>
        </div>
        <slot />
      </div>
    </transition>
  </ElTeleport>
</template>

<style lang="postcss">
.other-preview {
  padding: 2em;
  font-size: 16px;
  background-color: white;
  width: 500px;
  text-align: center;
  .file-name {
    display: flex;
    justify-content: center;
    flex-direction: column;
    & > div {
      margin: 1em 0;
      .text {
        font-size: 18px;
        font-weight: bold;
        padding-right: 4px;
      }
    }
  }
}
</style>

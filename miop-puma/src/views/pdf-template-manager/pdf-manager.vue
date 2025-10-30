<script setup>
import { ref, computed } from 'vue'
import { useMouse, useElementBounding } from '@vueuse/core'

import vuePdf from 'vue-pdf'
import DragItem from './components/DragItem.vue'

const { x: poix, y: poiy } = useMouse()
const src = 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/DOCS/Public/825853804439777280.pdf'

const pdf = ref(null)
const layer = ref(null)
const { top, left } = useElementBounding(pdf)
const boundingBox = useElementBounding(layer)

const pdfx = computed(() => {
  return poix.value - left.value
})
const pdfy = computed(() => {
  return 841 + top.value - poiy.value
})
const poiList = ref([])
function translatePoi(x, y) {
  return {
    x: x - left.value,
    y: 841 + top.value - y,
    domx: x - left.value,
    domy: y - top.value - 30,
    poix: x,
    poiy: y,
  }
}
function handleClick() {
  poiList.value.push(translatePoi(poix.value, poiy.value))
}
function handleUpdatePoi(poi, item) {
  const _poix = Number(poi.x.toFixed(0))
  // 补充poi高度
  const _poiy = Number(poi.y.toFixed(0)) + poi.height
  const { x, y, domx, domy, poix, poiy } = translatePoi(_poix, _poiy)
  item.x = x
  item.y = y
  item.domx = domx
  item.domy = domy
  item.poix = poix
  item.poiy = poiy
}
function resetPoiList() {
  poiList.value = []
}
</script>

<template>
  <div class="flex">
    <div ref="layer" class="relative">
      <drag-item
        v-for="item of poiList"
        :x="item.domx"
        :y="item.domy"
        :boundingBox="boundingBox"
        @update-poi="handleUpdatePoi($event, item)"
      ></drag-item>
      <vue-pdf class="pdf absolute" ref="pdf" :src="src" @click.native="handleClick"></vue-pdf>
    </div>
    <div class="w-32">
      <div>
        <p>鼠标坐标</p>
        <p>x: {{ poix }}</p>
        <p>y: {{ poiy }}</p>

        <p>pdf转换</p>
        <p>x: {{ pdfx }}</p>
        <p>y: {{ pdfy }}</p>

        <p>点击后记录坐标</p>
        <code>{{ poiList }}</code>
        <el-button @click="resetPoiList">清空</el-button>
      </div>
    </div>
  </div>
</template>

<style>
.pdf {
  width: 595px;
  height: 841px;
}
</style>

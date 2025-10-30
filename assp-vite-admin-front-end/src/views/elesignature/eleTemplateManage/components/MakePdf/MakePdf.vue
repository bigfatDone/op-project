<script lang="ts" setup>
import { useElementBounding, useMouse } from '@vueuse/core'
import { ElMessage } from 'element-plus'
import { cloneDeep } from 'lodash-es'
import * as PDFJS from 'pdfjs-dist'
import * as PdfWorker from 'pdfjs-dist/build/pdf.worker.mjs'
import { computed } from 'vue'
import vuePdfEmbed from 'vue-pdf-embed'
import DragItem from './DragItem.vue'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'
import useElesignCoordinate from '/@/views/elesignature/hooks/elesignCoordinate.ts'

declare global {
  interface Window {
    pdfjsWorker: any
  }
}

window.pdfjsWorker = PdfWorker // 替换包里的pdfjsWorker

const props = defineProps(['needSign', 'showResetBtn'])

const useElesignature = useElesignatureStore()
const { marginLeft, translatePoi, judgePoiInPdf } = useElesignCoordinate()

const vuePdf = ref(null)

const pdfParams = reactive({
  url: '',
  pageNum: 1,
  scale: 1,
  totalPageNum: 0,
  height: 0,
  scrollHeight: 0,
})
const allSealsList = ref<any[]>([])
const allPoiList = ref<any[]>([])
const { x: poix, y: poiy } = useMouse()

defineExpose({ allSealsList, allPoiList, init, setPoiParams, updataPoiList, updataSealsList })

const layer = ref(null)
const { y: scrollY } = useScroll(layer as any)
const { top, left } = useElementBounding(vuePdf as any)

function init(poiList: any, url: string, sealsList: any) {
  allPoiList.value = poiList
  pdfParams.url = url
  allSealsList.value = sealsList || []
  setSealsList()
  setPoiList()
  getPafTotalPageNum(url)
  useElesignature.setTop(top.value)
  useElesignature.setLeft(left.value)
}
function getPafTotalPageNum(url: string) {
  PDFJS.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/build/pdf.worker.mjs' // 替换为实际路径
  const loadingTask = PDFJS.getDocument(url)
  loadingTask.promise.then((pdf) => {
    pdfParams.totalPageNum = pdf.numPages
  })
}
function changePage(num: number, type = '') {
  if (type === 'jump') {
    let jumpNum = Number(num)
    if (jumpNum < 1) jumpNum = 1
    if (pdfParams.totalPageNum && jumpNum > pdfParams.totalPageNum) jumpNum = pdfParams.totalPageNum
    pdfParams.pageNum = jumpNum
  } else {
    pdfParams.pageNum = pdfParams.pageNum + num
  }
}
function setSealsList() {
  const storeData = JSON.parse(JSON.stringify(allSealsList.value))
  useElesignature.setSealsList(storeData)
}
function handleClick(data: any) {
  return new Promise((resolve, reject) => {
    if (allPoiList.value.length > 0) {
      allPoiList.value.forEach((item: any) => {
        item.isCurrent = false
      })
    }
    if (allSealsList.value.length > 0) {
      allSealsList.value.forEach((item: any) => {
        item.isCurrent = false
      })
    }
    if (data.x) {
      poix.value = data.x
    }
    if (data.y) {
      poiy.value = data.y
    }
    let poiItem: any = {}
    const { left, bottom } = translatePoi(poix.value, poiy.value, data.type, scrollY.value)
    // 判断点击的位置是否在pdf内
    if (!judgePoiInPdf(left, bottom)) {
      reject(false)
      return
    }
    poiItem.left = left
    poiItem.bottom = bottom
    const poiListLength = allPoiList.value.length
    const sealsListLength = allSealsList.value.length
    poiItem.isCurrent = true
    poiItem.pageNum = pdfParams.pageNum
    poiItem.qty = poiListLength + 1
    poiItem.type = data.type
    poiItem.width = 100
    poiItem.height = 20
    if (poiItem.type === 'sign') {
      poiItem.qty = sealsListLength + 1
      poiItem.height = 100
      poiItem.signTime = {
        dateFormat: '',
        posX: left,
        posY: poiItem.bottom - 40,
        posPage: sealsListLength + 1,
        width: 100,
        height: 20,
      }
      poiItem.qzyhfl = data.qzyhfl
      poiItem.sealUserType = ''
      poiItem.sealUserTypeCode = ''
      poiItem.signMainBody = ''
      poiItem.signMainBodyCode = ''
      poiItem.sealId = ''
      poiItem.sealName = ''
      poiItem.order = poiItem.qty
      if (['1', '3'].includes(poiItem.qzyhfl)) {
        poiItem.height = 40
      }
      allSealsList.value.push(poiItem)
    } else {
      poiItem.paramsName = ''
      poiItem.paramsCode = ''
      allPoiList.value.push(poiItem)
    }
    resolve(true)
  })
}
async function setPoiParams(data: any) {
  await handleClick(data)
  let currentPoi = allPoiList.value.find((x: any) => x.isCurrent)
  let currentSeals = allSealsList.value.find((x: any) => x.isCurrent)
  if (currentPoi) {
    currentPoi.paramsName = data.paramsName
    currentPoi.paramsCode = data.paramsCode
    setPoiList()
  } else if (currentSeals) {
    currentSeals.sealUserType = data.qzyhflName
    currentSeals.sealUserTypeCode = data.qzyhfl
    currentSeals.signMainBody = data.qsztName
    currentSeals.signMainBodyCode = data.qszt
    currentSeals.sealId = data.qsfId
    currentSeals.sealName = data.qsf
    if (data.qsrqName === '无') {
      delete currentSeals.signTime
    } else {
      currentSeals.signTime.dateFormat = data.qsrqName
    }
    setSealsList()
  } else {
    ElMessage('请先确认pdf坐标点')
  }
}
const currentPagePoiList = computed(() => {
  const current = allPoiList.value.filter((x: any) => x.pageNum === pdfParams.pageNum)
  const list = current.map((item: any) => {
    let domyHeight = item.height - 20
    item.domx = item.left + marginLeft.value
    item.domy = 821 - item.bottom - domyHeight
    return item
  })
  return list
})
const currentPageSealsList = computed(() => {
  const current = allSealsList.value.filter((x: any) => x.pageNum === pdfParams.pageNum)
  const list = current.map((item: any) => {
    let domyHeight = 0
    if (item.type === 'sign') {
      domyHeight = item.height - 20
      if (['1', '3'].includes(item.qzyhfl)) {
        domyHeight = 20
      }
    }
    item.domx = item.left + marginLeft.value
    item.domy = 821 - item.bottom - domyHeight
    if (item.signTime) {
      item.signTime.domx = item.signTime.posX + marginLeft.value
      item.signTime.domy = 821 - item.signTime.posY - (item.signTime.height - 20)
    }
    return item
  })
  return list
})
function handleRemove(item: any, index: number, type: string) {
  if (type === 'params') {
    allPoiList.value = allPoiList.value.filter((x) => x.qty != item.qty)
    setPoiList()
  } else if (type === 'sign') {
    allSealsList.value = allSealsList.value.filter((x) => x.signMainBodyCode != item.signMainBodyCode)
    setSealsList()
  } else {
    item.signTime = ''
    delete item.signTime
  }
}
function setPoiList() {
  const copyAllPoiList = JSON.parse(JSON.stringify(allPoiList.value))
  useElesignature.setStorePoiList(copyAllPoiList)
}
function handleUpdateCurrent(poi: any, item: any, type = '') {
  const copyItem = cloneDeep(item)
  allPoiList.value.forEach((poiItem) => {
    poiItem.isCurrent = false
  })
  allSealsList.value.forEach((poiItem) => {
    poiItem.isCurrent = false
  })
  item.isCurrent = true
  if (type === 'signTime') {
    item.signTime.width = Number(poi.width.toFixed(0))
    item.signTime.height = Number(poi.height.toFixed(0))
    const heightOffset = copyItem.signTime.height - item.signTime.height
    item.signTime.posY = item.signTime.posY + heightOffset
  } else {
    item.width = Number(poi.width.toFixed(0))
    item.height = Number(poi.height.toFixed(0))
    const heightOffset = copyItem.height - item.height
    item.bottom = item.bottom + heightOffset
  }
}
function handleUpdatePoi(poi: any, item: any, type = '') {
  const _poix = Number(poi.x.toFixed(0))
  // 补充poi高度
  const _poiy = Number(poi.y.toFixed(0)) + poi.height
  const { left, bottom } = translatePoi(_poix, _poiy, item.type, scrollY.value)
  if (!judgePoiInPdf(left, bottom)) {
    return
  }
  if (type === 'signTime') {
    item.signTime.posX = left
    item.signTime.posY = bottom
  } else {
    item.left = left
    item.bottom = bottom
  }
}
function resetPoiList() {
  allPoiList.value = []
  allSealsList.value = []
  setSealsList()
  setPoiList()
}
function updataPoiList(data: any) {
  allPoiList.value = data
}
function updataSealsList(data: any) {
  allSealsList.value = data
}
/* pdf参数相关 */
const pdfx = computed(() => {
  // return (poix.value - left.value) / 1.2;
  return poix.value - left.value
})
const pdfy = computed(() => {
  // return 841 * 1.2 + top.value - poiy.value;
  return 841 + top.value - poiy.value
})
</script>

<template>
  <div class="makePdf">
    <div ref="layer" class="pdfBox">
      <div>
        <template v-for="(item, index) of currentPagePoiList" :key="index + item.paramsCode">
          <drag-item
            drag-type="params"
            :parent-node="layer"
            :poi-item="item"
            :scroll-y="scrollY"
            @remove="handleRemove(item, index, 'params')"
            @update-current="handleUpdateCurrent($event, item)"
            @update-poi="handleUpdatePoi($event, item)"
          />
        </template>
        <template v-for="(item, index) of currentPageSealsList" :key="`${index}${item.signMainBody}Template`">
          <drag-item
            drag-type="sign"
            :parent-node="layer"
            :poi-item="item"
            :scroll-y="scrollY"
            @remove="handleRemove(item, index, 'sign')"
            @update-current="handleUpdateCurrent($event, item)"
            @update-poi="handleUpdatePoi($event, item)"
          />
          <drag-item
            v-if="item.signTime"
            drag-type="signTime"
            :parent-node="layer"
            :poi-item="item"
            :scroll-y="scrollY"
            @remove="handleRemove(item, index, 'signTime')"
            @update-current="handleUpdateCurrent($event, item, 'signTime')"
            @update-poi="handleUpdatePoi($event, item, 'signTime')"
          />
        </template>
      </div>
      <vue-pdf-embed
        ref="vuePdf"
        class="pdf"
        :height="841"
        :page="pdfParams.pageNum"
        :scale="pdfParams.scale"
        :source="pdfParams.url"
        :width="595"
      />
    </div>
    <div class="operateBtn">
      <div>
        <span style="margin-right: 10px">
          跳转
          <el-input
            v-model.number="pdfParams.pageNum"
            class="jumpInput"
            style="width: 50px !important"
            type="number"
            @blur="changePage(pdfParams.pageNum, 'jump')"
          />
          页
        </span>
        <el-button :disabled="pdfParams.pageNum === 1" type="primary" @click="changePage(-1)">上一页</el-button>
        <el-button :disabled="pdfParams.pageNum === pdfParams.totalPageNum" type="primary" @click="changePage(1)">下一页</el-button>
        <el-button v-if="showResetBtn" type="primary" @click="resetPoiList">清空</el-button>
        <!-- <div class="poiList">
          <p>鼠标坐标</p>
          <p>x: {{ poix }}</p>
          <p>y: {{ poiy }}</p>

          <p>pdf转换</p>
          <p>x: {{ pdfx }}</p>
          <p>y: {{ pdfy }}</p>
          <p>currentPagePoiList: {{ currentPagePoiList }}</p>
          <p>currentPageSealsList: {{ currentPageSealsList }}</p>
        </div> -->
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.makePdf {
  .pdfBox {
    position: relative;
    height: 600px;
    overflow-x: hidden;
    overflow-y: scroll;

    &::-webkit-scrollbar {
      width: 0;
      background-color: transparent;
    }
  }
  .pdf {
    position: absolute;
    width: 597px;
    height: 843px;
    margin-left: 140px;
    text-align: center;
    border: 1px solid red;
    // transform: scale(1.2);
    transform-origin: left bottom;
  }
  .poiList {
    position: fixed;
    top: 300px;
    left: 200px;
    width: 200px;
  }
  .operateBtn {
    padding-top: 10px;
    text-align: center;
  }
  .jumpInput {
    width: 50px !important;
  }
  .jumpInput:deep(input::-webkit-outer-spin-button),
  .jumpInput:deep(input::-webkit-inner-spin-button) {
    -webkit-appearance: none !important;
  }
  .jumpInput:deep(input[type='number']) {
    -moz-appearance: textfield;
  }
}
</style>

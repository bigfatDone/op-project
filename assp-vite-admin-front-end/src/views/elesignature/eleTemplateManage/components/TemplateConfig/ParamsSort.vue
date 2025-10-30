<script setup lang="ts">
import { OpColumn, OpTable } from '@oppein/vue-component-plus'
import { computed, ref, watch } from 'vue'
import { VueDraggable } from 'vue-draggable-plus'
import { useElesignatureStore } from '/@/store/modules/elesignature.ts'

const emit = defineEmits(['setPoiList'])
const useElesignature = useElesignatureStore()
const { storePoiList } = storeToRefs(useElesignature)
const copyStorePoiList = ref([])
const header = [
  { name: '参数名称', key: 'paramsName', type: null, width: null },
  { name: '排序', key: 'qty', type: null, width: null },
]
const poiListRef = ref<any>(null)
const { top } = useElementBounding(poiListRef as any)
const poiListHeight = computed(() => {
  return window.innerHeight - top.value - 120
})
watch(
  storePoiList,
  (newVal) => {
    const copyNewVal = JSON.parse(JSON.stringify(newVal))
    copyStorePoiList.value = copyNewVal
  },
  { deep: true, immediate: true }
)
watch(copyStorePoiList, (newVal, oldVal) => {
  copyStorePoiList.value.forEach((item: any, index: number) => {
    item.qty = index + 1
  })
  emit('setPoiList', copyStorePoiList.value)
})
function sortPoiList() {
  copyStorePoiList.value = copyStorePoiList.value.sort((a: any, b: any) => {
    return a.qty - b.qty
  })
  copyStorePoiList.value.forEach((item: any, index: number) => {
    item.qty = index + 1
  })
  emit('setPoiList', copyStorePoiList.value)
}
</script>

<template>
  <div>
    <div style="padding-bottom: 10px">
      以下可进行拖拽，配置后导入模板则按照以下顺序展示（注：导入模板前面是固定字段， 后面是签章信息，中间才按此处配置顺序展示）
    </div>
    <vue-draggable v-model="copyStorePoiList" :animation="150" target="tbody">
      <op-table ref="poiListRef" class="signList" :data="copyStorePoiList" :max-height="poiListHeight">
        <op-column
          v-for="column in header"
          :key="column.key"
          align="center"
          :label="column.name"
          :prop="column.key"
          :type="column.type"
          :width="column.width"
        >
          <template #default="scope">
            <el-input-number v-if="column.key === 'qty'" v-model="scope.row[column.key]" :max="100" :min="1" @blur="sortPoiList()" />
            <span v-else class="dragItem">{{ scope.row[column.key] }}</span>
          </template>
        </op-column>
      </op-table>
    </vue-draggable>
  </div>
</template>

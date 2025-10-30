<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { ElInput, ElScrollbar, ElTreeV2 } from 'element-plus'
import type { CheckedInfo } from 'element-plus/es/components/tree-v2/src/types.mjs'
import { useMarketLine } from '@oppein-component-plus/hooks'
import type { ClassifyChecked } from '../types.ts'

const props = defineProps({
  height: {
    type: Number,
    default: 300,
  },
  classify: {
    type: Array<string>,
  },
})
const treeProps = {
  children: 'children',
  label: 'name',
  disabled: 'disabled',
}
const treeRef = ref<InstanceType<typeof ElTreeV2>>()

// 选择数据
const modelValue = defineModel<ClassifyChecked[]>({ default: [] })
const { onlyLineData: treeData, getTreeData } = useMarketLine(props.classify)
watch(modelValue, (value) => {
  initCheck(value.map(item => item.classifyId))
})

function initCheck(ids: string[]) {
  if (!ids) {
    return
  }
  treeRef.value!.setCheckedKeys([])
  treeRef.value!.setCheckedKeys(modelValue.value.map(item => item.classifyId))
}

getTreeData().then(() => {
  nextTick(() => {
    initCheck(modelValue.value.map(item => item.classifyId))
  })
})

// 节点过滤
const searchText = ref('')
function onQueryChanged(query: string) {
  treeRef.value!.filter(query)
}
function filterMethod(query: string, node: any) {
  if (!query)
    return true
  return node.name!.includes(query)
}

// 节点选择
const checkedList = computed(() => {
  return modelValue.value.map(item => item.classifyId)
})
function handleCheck(item: any, prop: CheckedInfo) {
  console.log(item)
  const { checkedNodes } = prop
  const _selectList = checkedNodes.map((item) => {
    return {
      classifyId: item.id,
      classifyName: item.name,
    }
  })
  modelValue.value = _selectList
}
</script>

<template>
  <ElInput
    v-model="searchText"
    style="width: 240px"
    placeholder="请输入关键字搜索" class="mb-2 ml-3"
    @input="onQueryChanged"
  />
  <ElScrollbar :height="height" class="pl-5">
    <ElTreeV2
      ref="treeRef"
      v-model="modelValue"
      :height="height"
      default-expand-all
      :show-checkbox="true"
      :data="treeData"
      :props="treeProps"
      :default-expanded-keys="checkedList"
      :default-checked-keys="checkedList"
      :filter-method="filterMethod"
      node-key="id"
      :indent="45"
      @check="handleCheck"
    />
  </ElScrollbar>
</template>

<style scoped lang="postcss">

</style>

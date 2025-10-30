<script setup lang="ts">
import { request } from '@oppein-component-plus/services'
import { onUnmounted, ref, watch } from 'vue'
import { onMounted } from 'vue-demi'
import { ElInput, ElScrollbar, ElTreeV2 } from 'element-plus'
import type { CheckedInfo, TreeKey } from 'element-plus/es/components/tree-v2/src/types.mjs'
import type { DepartmentChecked, DepartmentData } from '../types'

defineProps({
  height: {
    type: Number,
    default: 300,
  },
})
const emit = defineEmits(['onSelected'])

const list = ref<DepartmentData[]>([])
async function fetchData() {
  const { status, data } = await request<{ departmentList: DepartmentData[] }, any>('GET_ORGANIZATIONAL_STRUCTURE_LIST', { orgType: 'OPPEIN', type: 'department' })
  if (status) {
    const departmentList: DepartmentData[] = tile2nest<DepartmentData>(data.departmentList, 'id', 'superiorId', 'children')
    list.value = departmentList
  }
}

function tile2nest<T>(array: T[], key: string, pKey: string, childrenKey: string) {
  if (!array || array.constructor !== Array) {
    return array
  }
  // 复制一份，避免修改原始数组
  let ary = [...array]
  key = key || 'id'
  pKey = pKey || 'parentId'
  childrenKey = childrenKey || 'children'
  // 定义一个待移除数组
  const ary2remove: string[] = []
  // eslint-disable-next-line array-callback-return
  ary.map((item: any) => {
    if (item[key] !== item[pKey]) {
      // 找父节点
      const p: any = ary.filter((c: any) => c[key] === item[pKey])
      if (p && p.length === 1) {
        p[0][childrenKey] = p[0][childrenKey] || []
        // 将子节点放到父节点中
        p[0][childrenKey].push(item)
        ary2remove.push(item[key])
      }
    }
  })
  // 遍历移除待删除对象
  // eslint-disable-next-line array-callback-return
  ary2remove.map((item) => {
    ary = ary.filter((c: any) => c[key] !== item)
  })
  return ary
}

const query = ref('')
const treeRef = ref<InstanceType<typeof ElTreeV2>>()

// 树搜索
function onQueryChanged(query: string) {
  treeRef.value!.filter(query)
}
function filterMethod(query: string, node: any) {
  return node.name!.includes(query)
}

// 选择相关逻辑
const modelValue = defineModel<DepartmentChecked[]>({
  default: [],
})
function onCheck(data: Record<string, any>, checkInfo: CheckedInfo) {
  const { checkedKeys, checkedNodes } = checkInfo
  const { id } = data

  if (checkedKeys.includes(id)) {
    // 勾选
    recursionChildren(data, checkedKeys, checkedNodes)
    recursionParent(data, checkedKeys, checkedNodes)
  }

  const _checkedNodes = JSON.parse(JSON.stringify(checkedNodes))
  // 删除_checkedNodes所有children属性
  for (const node of _checkedNodes) {
    delete node.children
  }

  modelValue.value = _checkedNodes.map((node: DepartmentData) => {
    return {
      deptId: node.id,
      deptName: node.name,
    }
  })
  emit('onSelected', _checkedNodes)
}

// 递归清空所有子节点
function recursionChildren(checkNode: Record<string, any>, checkedKeys: TreeKey[], checkedNodes: Record<string, any>[]) {
  // 如果选中的节点有子节点，需要清空与子节点命中的所有checkedKeys的节点key
  if (checkNode.children && checkNode.children.length) {
    checkNode.children.forEach((child: DepartmentData) => {
      const { id } = child
      const index = checkedKeys.indexOf(id)
      if (index > -1) {
        checkedKeys.splice(index, 1)
        checkedNodes.splice(index, 1)
      }
      recursionChildren(child, checkedKeys, checkedNodes)
    })
  }
}
// 递归选中所有父节点
function recursionParent(checkNode: Record<string, any>, checkedKeys: TreeKey[], checkedNodes: Record<string, any>[]) {
  const { superiorId } = checkNode
  const _nodes = treeRef.value?.getNode(superiorId)
  if (_nodes && _nodes.data) {
    const parentNode = _nodes.data
    const childrenIds = recursionChildrenIds(parentNode)
    const isAllChecked = childrenIds.every(childId => checkedKeys.includes(childId))
    const hasParentKeys = checkedKeys.indexOf(superiorId)
    if (isAllChecked && hasParentKeys === -1) {
      // 如果parentNode的全部子节点id都在checkedKeys中，选中parentNode,清空parentNode的子节点
      checkedKeys.push(superiorId)
      checkedNodes.push(parentNode)
      recursionChildren(parentNode, checkedKeys, checkedNodes)
    }
    else if (!isAllChecked && hasParentKeys > -1) {
      // 如果子节点不是全选的，那么要删除已选的父id
      checkedKeys.splice(hasParentKeys, 1)
      checkedNodes.splice(hasParentKeys, 1)
    }
    recursionParent(parentNode, checkedKeys, checkedNodes)
  }
}

// 递归找出所有子节点的id
function recursionChildrenIds(node: Record<string, any>) {
  const childrenIds: string[] = []
  if (node.children && node.children.length) {
    node.children.forEach((child: DepartmentData) => {
      childrenIds.push(child.id)
      childrenIds.push(...recursionChildrenIds(child))
    })
  }
  return childrenIds
}

function initCheck(data: string[]) {
  if (!data) {
    return
  }
  treeRef.value?.setCheckedKeys(data)
}

watch(modelValue, (value) => {
  initCheck(value.map(item => item.deptId))
})

onMounted(async () => {
  await fetchData()
  initCheck(modelValue.value.map(item => item.deptId))
})

onUnmounted(() => {
  // FIXME: ElTreeV2和ElTree会亏性能，暂时没找到问题
})
</script>

<template>
  <ElInput
    v-model="query"
    style="width: 240px"
    clearable
    placeholder="请输入关键字搜索" class="mb-2 ml-3"
    @input="onQueryChanged"
  />
  <ElScrollbar :height="height">
    <ElTreeV2
      ref="treeRef"
      v-model="modelValue"
      :height="height"
      default-expand-all
      :show-checkbox="true"
      :check-strictly="true"
      :data="list"
      :props="{
        children: 'children',
        label: 'name',
      }"
      :filter-method="filterMethod"
      node-key="id"
      @check="onCheck"
    />
  </ElScrollbar>
</template>

<style scoped lang="postcss">

</style>

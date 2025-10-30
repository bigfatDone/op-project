<script setup lang="ts">
import { onMounted, ref } from 'vue-demi'
import { request } from '@oppein-component-plus/services'

defineEmits(['change'])

const value = defineModel()

interface Org {
  id: number | string
  name: string
  superiorId: number | string
  children: Org[]
}
const orges = ref<Org[]>([])
async function fetchData() {
  const { status, data }: any = await request('GET_ORGANIZATIONAL_STRUCTURE_LIST', { orgType: 'OPPEIN', type: 'department' })
  if (status) {
    const departmentList = tile2nest(data.departmentList, 'id', 'superiorId', 'children')
    orges.value = [
      {
        name: '欧派家居集团',
        id: '1',
        superiorId: '-1',
        children: departmentList,
      },
    ]
    console.log(orges.value)
  }
}

onMounted(() => {
  fetchData()
})

function tile2nest(array: any[], key: string, pKey: string, childrenKey: string) {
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
  ary.map((item) => {
    if (item[key] !== item[pKey]) {
      // 找父节点
      const p = ary.filter(c => c[key] === item[pKey])
      if (p && p.length === 1) {
        p[0][childrenKey] = p[0][childrenKey] || []
        // 将子节点放到父节点中
        p[0][childrenKey].push(item)
        ary2remove.push(item[key])
      }
    }
  })
  // 遍历移除待删除对象
  ary2remove.map((item) => {
    ary = ary.filter(c => c[key] !== item)
  })
  return ary
}
</script>

<template>
  <ElTreeSelect
    v-model="value"
    :data="orges"
    check-strictly
    :render-after-expand="true"
    default-expand-all
    show-checkbox
    node-key="id"
    filterable
    clearable
    :props="{
      children: 'children',
      label: 'name',
      isLeaf: 'leaf',
    }"
    style="width: 340px"
    width="340px"
    @change="(_value: any) => $emit('change', _value)"
  />
</template>

<style scoped lang="postcss">
</style>

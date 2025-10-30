<script lang="ts" setup>
import { ref, watch } from 'vue'
import { OpFieldPanel } from '../op-field-panel/index.ts'
import type { Collection } from './types.ts'
import { useOpUCAllSelector } from './function.ts'

const props = defineProps<{
  classify?: string[]
  disabled?: boolean
}>()

const { showDialog } = useOpUCAllSelector('op-uc-all-selector')

const collection = defineModel<Collection>({
  default: () => {
    return {
      department: [],
      users: [],
      position: [],
      markets: [],
      skills: [],
      classify: [],
      shops: [],
    }
  },
})

const selectedList = ref<{ label: string, value: string }[]>([])
watch(collection, () => {
  setSelectList()
})
function setSelectList() {
  if (collection.value) {
    const _list: { label: string, value: string }[] = []
    collection.value.markets?.forEach((item) => {
      _list.push({
        label: item.orgName,
        value: item.orgId,
      })
    })

    collection.value.department?.forEach((item) => {
      _list.push({
        label: item.deptName,
        value: item.deptId,
      })
    })

    collection.value.users?.forEach((item) => {
      _list.push({
        label: item.userName,
        value: item.userId,
      })
    })

    collection.value.position?.forEach((item) => {
      _list.push({
        label: `${item.positionName}(${item.marketClassifyName})`,
        value: item.positionId,
      })
    })

    collection.value.skills?.forEach((item) => {
      _list.push({
        label: item.brandName + item.categoryName,
        value: item.categoryId,
      })
    })

    collection.value.classify?.forEach((item) => {
      _list.push({
        label: item.classifyName,
        value: item.classifyId,
      })
    })

    collection.value.shops?.forEach((item) => {
      _list.push({
        label: item.shopName,
        value: item.shopId,
      })
    })
    selectedList.value = _list
  }
}

async function handleOpen() {
  try {
    const payload = await showDialog({
      currentSelected: collection.value,
      classify: props.classify,
    })
    collection.value = payload
  }
  catch {
    console.log('cancel')
  }
}
</script>

<template>
  <OpFieldPanel
    v-model="selectedList"
    :disabled="props.disabled"
    placeholder="请选择权限范围"
    :config="{
      label: 'label',
      value: 'value',
    }"
    @open="handleOpen"
  />
</template>

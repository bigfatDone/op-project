<script setup lang="ts">
import { useClassify, useDictData } from '@oppein-component-plus/hooks'
import type { DictData } from '@oppein-component-plus/services'
import type { Ref } from 'vue'
import { ElBadge, ElCard, ElCheckbox, ElCheckboxGroup, ElCol, ElRadio, ElRadioGroup, ElRow } from 'element-plus'
import { computed, onMounted, ref, watch } from 'vue'
import type { PositionChecked, PositionData } from '../types'

const props = defineProps<{
  classify?: string[]
}>()

const positionCheckedList = defineModel<PositionChecked[]>({
  default: [],
})

const _split = '__'

const {
  getDictData,
} = useDictData(['ROOT_MARKET_POST_TYPE'])
const { classifyList } = useClassify(props.classify)
const positionList = ref<DictData[]>([])

const isAllPositionByClassify: Ref<Record<string, boolean>> = ref({
  all: false,
},
)

getDictData().then((res) => {
  positionList.value = res.ROOT_MARKET_POST_TYPE.value
  classifyList.value.forEach((classify) => {
    // 初始化isAllPositionByClassify
    isAllPositionByClassify.value[classify.value] = false
  })
})

const classifySelected = ref('all')

// 每个事业部都有数据层面上互相独立的渠道列表
const classPositionTypeList = computed(() => {
  const list: Record<string, PositionData[]> = {}
  classifyList.value.forEach((classItem) => {
    list[classItem.value] = positionList.value.map((item) => {
      const newItem: PositionData = JSON.parse(JSON.stringify(item))
      newItem.marketClassify = classItem.value
      newItem.marketClassifyName = classItem.label
      newItem.positionValue = newItem.value
      return newItem
    })
  })
  list.all = positionList.value.map((item) => {
    const newItem: PositionData = JSON.parse(JSON.stringify(item))
    newItem.marketClassify = 'all'
    newItem.positionValue = newItem.value
    newItem.marketClassifyName = '全部'
    return newItem
  })
  return list
})

// 事业线维度的岗位列表已选数量
const positionCheckedCountWithClassify = computed(() => {
  const countObj: Record<string, number> = {
    all: 0,
  }
  classifyList.value.forEach((classify) => {
    countObj[classify.value] = positionCheckedList.value.filter(item => item.marketClassify === classify.value).length
  })

  countObj.all = positionCheckedList.value.filter(item => item.marketClassify === 'all').length

  return countObj
})

// 当前事业线的岗位列表
const positionListWithClassify = computed(() => {
  return classPositionTypeList.value[classifySelected.value] || []
})
const allPositionList = computed(() => {
  return Object.values(classPositionTypeList.value).flat()
})

// selection的值是item.marketClassify__item.value
const selection = ref<string[]>([])
watch(selection, (val) => {
  positionCheckedList.value.length = 0
  val.forEach((item) => {
    const [marketClassify, positionValue] = item.split(_split)
    if (!positionCheckedList.value.some(c => c.marketClassify === marketClassify && c.positionValue === positionValue)) {
      const obj = allPositionList.value.find(c => c.marketClassify === marketClassify && c.value === positionValue)
      if (obj) {
        positionCheckedList.value.push({
          id: obj.id,
          type: obj.type,
          label: obj.label,
          marketClassify: obj.marketClassify,
          marketClassifyName: obj.marketClassifyName,
          positionValue: obj.value,
          positionId: obj.id,
          positionType: obj.type,
          positionName: obj.label,
        })
      }
    }
  })
}, {
  deep: true,
})

// 每次选择checkbox是判断当前事业部的岗位是否已经全选
function handleCheckedPositionChange(val: string[]) {
  // 选中的岗位列表接口是item.marketClassify_item.value
  const _selectedWithClassify = val.map((item) => {
    const [marketClassify, positionValue] = item.split(_split)
    return {
      marketClassify,
      positionValue,
    }
  }).filter(item => item.marketClassify === classifySelected.value)
  isAllPositionByClassify.value[classifySelected.value] = _selectedWithClassify.length > 0 && positionListWithClassify.value.length === _selectedWithClassify.length
}

// 点击多选框的全选
function handleCheckAllPositionChange(val: boolean): any {
  if (val) {
    positionListWithClassify.value.forEach((item) => {
      if (!selection.value.includes(`${item.marketClassify}${_split}${item.positionValue}`)) {
        selection.value.push(`${item.marketClassify}${_split}${item.positionValue}`)
      }
    })
  }
  else {
    positionListWithClassify.value.forEach((item) => {
      if (selection.value.includes(`${item.marketClassify}${_split}${item.positionValue}`)) {
        const index = selection.value.findIndex(c => c === `${item.marketClassify}${_split}${item.positionValue}`)
        selection.value.splice(index, 1)
      }
    })
  }
}

function setCurrentList() {
  // 将positionCheckedList中的数据转换为selection
  selection.value = positionCheckedList.value.map((item) => {
    return `${item.marketClassify}${_split}${item.positionValue}`
  })
}

function onRemove(item: PositionChecked) {
  // 删除selection中的数据
  const index = selection.value.findIndex(c => c === `${item.marketClassify}${_split}${item.positionValue}`)
  if (index !== -1) {
    selection.value.splice(index, 1)
  }
}

defineExpose({
  onRemove,
})

onMounted(async () => {
  if (props.classify && props.classify.length > 0) {
    classifySelected.value = props.classify[0]
  }
  await getDictData()

  setCurrentList()
})
</script>

<template>
  <ElCard>
    <ElRadioGroup v-model="classifySelected">
      <template v-if="!classify">
        <ElBadge :is-dot="positionCheckedCountWithClassify.all !== 0" size="small" :offset="[-10, 0]">
          <ElRadio value="all" border size="small" class="mb-[6px] mr-[10px]!">
            全部
          </ElRadio>
        </ElBadge>
      </template>
      <template v-for="item in classifyList">
        <ElBadge :is-dot="positionCheckedCountWithClassify[item.value] !== 0" size="small" :offset="[-10, 0]">
          <ElRadio
            :key="item.value"
            class="mb-[6px] mr-[10px]!"
            border
            size="small"
            :value="item.value"
          >
            {{ item.label }}
          </ElRadio>
        </ElBadge>
      </template>
    </ElRadioGroup>
    <ElDivider class="my-[8px]!" />
    <ElRow :gutter="10">
      <ElCheckbox v-model="isAllPositionByClassify[classifySelected]" class="ml-1" @change="(val: any) => handleCheckAllPositionChange(val)">
        全选
      </ElCheckbox>
    </ElRow>
    <ElCheckboxGroup v-model="selection" @change="handleCheckedPositionChange">
      <ElRow :gutter="10">
        <ElCol v-for="item of positionListWithClassify" :key="item.positionValue" :span="6">
          <ElCheckbox :value="`${item.marketClassify}${_split}${item.value}`">
            {{ item.label }}
          </ElCheckbox>
        </ElCol>
      </ElRow>
    </ElCheckboxGroup>
  </ElCard>
</template>

<style scoped lang="postcss">

</style>

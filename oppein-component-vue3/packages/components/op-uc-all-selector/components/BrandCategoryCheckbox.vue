<script setup lang="ts">
import { request } from '@oppein-component-plus/services'
import { ElCard, ElCheckbox, ElCol, ElRow, ElScrollbar } from 'element-plus'
import { onMounted, ref, watch } from 'vue-demi'
import type { BrandCategoryData, SkillChecked, SkillListData } from '../types'

defineProps<{ height: number }>()
const isAllChecked = ref(false)
const modelValue = defineModel<SkillChecked[]>({
  default: () => [],
})
const listData = ref<SkillListData[]>([])

function handleCheckAll(checked: any) {
  if (Array.isArray(listData.value)) {
    listData.value.forEach((item) => {
      item.children.forEach((child) => {
        child.checked = checked
      })
    })
  }
}

function handleSubCheckAll(checked: boolean, value: SkillListData) {
  value.children.forEach((child) => {
    child.checked = checked
  })
}

onMounted(() => {
  fetchData()
})
async function fetchData() {
  const { status, data } = await request<BrandCategoryData[], any>('GET_ALL_BRAND_OR_CATEGORY_LIST_TO_TREE')
  if (status) {
    listData.value = data.map((item) => {
      const { children: categoryList, ...brandData } = item
      const skillItem = {
        ...brandData,
      } as SkillListData
      if (!categoryList) {
        return skillItem
      }
      const children: SkillChecked[] = categoryList.map((child) => {
        return {
          id: child.id,
          checked: false,
          brandCode: item.dictCode,
          brandName: item.dictLabel,
          brandId: item.dictId,
          categoryCode: child.dictCode,
          categoryName: child.dictLabel,
          categoryId: child.dictId,
          brandCategoryCode: `${item.dictCode}-${child.dictCode}`,
          brandCategoryName: `${item.dictLabel}-${child.dictLabel}`,
          code: child.dictCode,
        }
      })

      const allCheckedItem: SkillChecked = {
        id: `${Math.random()}`,
        checked: false,
        brandCode: item.dictLabel,
        brandId: item.dictId,
        brandName: item.dictLabel,
        categoryId: 'all',
        categoryCode: 'all',
        categoryName: '全部',
      }
      skillItem.children = [
        allCheckedItem,
        ...children,
      ]
      return skillItem
    })

    setCurrentSelect()
  }
}

watch(listData, (value) => {
  const checkedList: SkillChecked[] = []
  if (Array.isArray(value)) {
    value.forEach((item) => {
      checkedList.push(...item.children.filter(child => child.checked && child.categoryCode !== 'all'))
    })
    modelValue.value = checkedList
  }
}, { deep: true })

function setCurrentSelect() {
  if (Array.isArray(modelValue.value)) {
    listData.value.forEach((item) => {
      item.children.forEach((child) => {
        if (child.categoryCode === 'all') {
          child.checked = modelValue.value.filter(v => v.brandCode === item.dictCode).length === item.children.length - 1
        }
        else {
          child.checked = modelValue.value.some(v => v.categoryCode === child.categoryCode && v.brandCode === item.dictCode)
        }
      })
    })
  }
}
</script>

<template>
  <ElCard>
    <ElCheckbox v-model="isAllChecked" label="全部" class="mb-2" @change="handleCheckAll" />
    <ElScrollbar :height="height">
      <ElRow v-for="(pItem, key) in listData" :key="key" :gutter="10" class="w-full">
        <ElCol :span="3" :sm="6" :md="6" :lg="3" :xl="3">
          <span class="text-sm font-500">{{ pItem.dictLabel }}</span>
        </ElCol>
        <ElCol :span="21" :sm="24" :md="24" :lg="21" :xl="21">
          <template v-for="item in pItem.children" :key="item.categoryId">
            <ElCheckbox
              v-if="item.categoryCode === 'all'"
              v-model="item.checked"
              label="全部"
              @change="(checked: any) => handleSubCheckAll(checked, pItem)"
            />
            <ElCheckbox v-else v-model="item.checked" :label="`${item.categoryName}`" />
          </template>
        </ElCol>
      </ElRow>
    </ElScrollbar>
  </ElCard>
</template>

<style scoped lang="postcss">

</style>

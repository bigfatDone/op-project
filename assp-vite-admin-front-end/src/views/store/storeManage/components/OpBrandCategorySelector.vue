<script setup lang="ts">
import { getAllBrandOrCategoryListToTree } from '/@/views/store/storeManage/api.ts'
import type { CategoryItem } from '/@/views/store/storeManage/type.ts'

const modelValue = defineModel<any>()
const brand = defineModel<string>('brand')
const category = defineModel<string>('category')

defineProps({
  placeholder: {
    type: String,
    default: '请选择品牌分类',
  },
  clearable: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  multiple: {
    type: Boolean,
    default: false,
  },
})

const brandCategory = ref<CategoryItem[]>([])

function handleChange(value: any) {
  modelValue.value = value
  if (Array.isArray(value)) {
    brand.value = value[0]
    category.value = value[1]
  } else {
    brand.value = ''
    category.value = ''
  }
}

const loading = ref(false)
onMounted(async () => {
  const { status, data } = await getAllBrandOrCategoryListToTree().finally(() => {
    loading.value = false
  })
  if (status) {
    brandCategory.value = data
  }
})
</script>

<template>
  <el-cascader
    id="cascader"
    v-model="modelValue"
    v-loading="loading"
    :clearable="clearable"
    :disabled="disabled"
    expand-trigger="hover"
    :options="brandCategory"
    :placeholder="placeholder"
    :props="{ label: 'name', children: 'children', disabled: 'disabled', value: 'code', multiple }"
    size="small"
    @change="handleChange"
  />
</template>

<style scoped lang="scss"></style>

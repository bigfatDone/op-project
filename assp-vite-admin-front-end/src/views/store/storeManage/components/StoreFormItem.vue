<script setup lang="ts">
import type { FieldItem } from '/@/views/store/storeFormConfig/composables'

const FIELD_DATA = inject('FIELD_DATA') as any

onMounted(() => {
  // console.log('FIELD_DATA', FIELD_DATA)
})
const _$attrs = useAttrs()
const fieldItem = computed(() => FIELD_DATA.value.find((item: FieldItem) => item.field === _$attrs.prop))
const disabled = computed(() => fieldItem.value.read && !fieldItem.value.write && !fieldItem.value.required)
const required = computed(() => fieldItem.value && fieldItem.value.required)
const isShow = computed(() => fieldItem.value && !fieldItem.value.none)
const option = computed(() => {
  if (!fieldItem.value && !fieldItem.value.option) {
    return []
  }
  return [...fieldItem.value.option]
})

function handleAttrsChange(val: any) {
  if (!required.value && val.rules && Array.isArray(val.rules)) {
    val.rules = val.rules.filter((_: any) => !Object.prototype.hasOwnProperty.call(_, 'required'))
  }
  if (required.value) {
    if (!val.rules || !Array.isArray(val.rules)) {
      val.rules = []
    }
    const rules = val.rules.filter((_: any) => Object.prototype.hasOwnProperty.call(_, 'required'))
    if (rules && rules.length === 0) {
      val.rules.push({ required: true, message: `${val.label}该字段为必填项` })
    }
  }
  // console.log(val)
  return val
}
</script>

<template>
  <el-col v-if="isShow" :span="12">
    <el-form-item v-bind="handleAttrsChange($attrs)" :required="required" size="small">
      <slot :disabled="disabled" :option="option"></slot>
    </el-form-item>
  </el-col>
</template>

<style scoped lang="scss"></style>

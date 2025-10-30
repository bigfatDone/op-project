<script setup lang="ts">
import type { FieldItem } from '/@/views/store/storeFormConfig/composables'

const FIELD_DATA = inject('FIELD_DATA') as any
const _$attrs = useAttrs()

const fieldItem = computed(() => FIELD_DATA.value.find((item: FieldItem) => item.field === _$attrs.prop))
const disabled = computed(() => fieldItem.value.read && !fieldItem.value.write && !fieldItem.value.required)
const required = computed(() => {
  if (!fieldItem.value) return false
  return fieldItem.value.required
})
const isShow = computed(() => {
  if (!fieldItem.value) return true
  return !fieldItem.value.none
})
const option = computed(() => {
  if (!fieldItem.value) return true
  return fieldItem.value.option || []
})

function handleAttrsChange(val: any) {
  if (!required.value && val.rules && Array.isArray(val.rules)) {
    val.rules = val.rules.filter((_: any) => !Object.prototype.hasOwnProperty.call(_, 'required'))
  }
  if (required.value) {
    if (!val.rules || !Array.isArray(val.rules)) {
      val.rules = []
    }
    const rules = val.rules && val.rules.filter((_: any) => Object.prototype.hasOwnProperty.call(_, 'required'))
    if (rules && rules.length === 0) {
      val.rules.push({ required: true, message: `${val.label}该字段为必填项` })
    }
  }
  return val
}
</script>

<template>
  <el-form-item v-if="isShow" v-bind="handleAttrsChange($attrs)" class="w-[50%] inline-block" :required="required">
    <slot :disabled="disabled" :option="option"></slot>
  </el-form-item>
</template>

<style scoped lang="scss"></style>

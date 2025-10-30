<script>
import { validates } from '/@/views/store/storeManage/composables/constant.ts'

export default {
  name: 'FormItemInput',
  model: {
    prop: 'value',
    event: 'input',
  },
  props: {
    value: {
      type: String,
      default: '',
    },
    label: {
      type: String,
      default: '',
    },
    type: {
      type: String,
      default: 'number',
    },
    width: {
      type: String,
      default: '33%',
    },
    unit: {
      type: String,
      default: 'm2',
    },
    isEdit: {
      type: Boolean,
      default: false,
    },
    required: {
      type: Boolean,
      default: false,
    },
    rules: {
      type: Array,
      default: () => [],
    },
    prop: {
      type: String,
      default: '',
    },
  },
  computed: {
    modelValue: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    rulesValue() {
      if (this.type === 'number' && ['套', '天'].includes(this.unit)) {
        return [...this.rules, validates.validateNumber]
      } else if (this.unit === 'm2' || this.unit === '米' || this.unit === '%') {
        return [...this.rules, validates.validateArea]
      }
      return this.rules
    },
  },
}
</script>

<template>
  <el-form-item
    :label="label"
    :prop="prop"
    :required="required"
    :rules="rulesValue"
    size="small"
    :style="{ width, display: 'inline-block' }"
    :type="type"
  >
    <el-input v-if="isEdit" v-model="modelValue" clearable>
      <template v-if="unit" #append>{{ unit }}</template>
    </el-input>
    <template v-else>{{ value }}</template>
  </el-form-item>
</template>

<style scoped lang="scss"></style>

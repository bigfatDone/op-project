<script>
export default {
  name: 'FormItemDate',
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
    width: {
      type: String,
      default: '33%',
    },
    isEdit: {
      type: Boolean,
      default: false,
    },
    required: {
      type: Boolean,
      default: false,
    },
    prop: {
      type: String,
      default: '',
    },
    placeholder: {
      type: String,
      default: '请选择时间',
    },
    rules: {
      type: Array,
      default: () => [],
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
  },
}
</script>

<template>
  <el-form-item :label="label" :required="required" :rules="rules" size="small" :style="{ width, display: 'inline-block' }">
    <el-date-picker v-if="isEdit" v-model="modelValue" :placeholder="placeholder" type="date" />
    <template v-else>
      {{ value }}
    </template>
  </el-form-item>
</template>

<style scoped lang="scss"></style>

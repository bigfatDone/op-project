<script>
export default {
  name: 'DecorateFormItem',
  inject: ['FIELD_DATA'],
  computed: {
    fieldItem() {
      if (this.$attrs.prop.includes('.')) {
        const path = this.$attrs.prop.split('.')
        const pItem = this.FIELD_DATA.find((item) => item.field === path[0])
        return pItem.children.find((item) => item.field === path[1])
      }
      return this.FIELD_DATA.find((item) => item.field === this.$attrs.prop)
    },
    disabled() {
      if (!this.fieldItem) {
        return false
      }
      return this.fieldItem.read && !this.fieldItem.write && !this.fieldItem.required
    },
    required() {
      if (!this.fieldItem) {
        return false
      }
      return this.fieldItem.required
    },
    isShow() {
      if (!this.fieldItem) {
        return true
      }
      return !this.fieldItem.none
    },
    option() {
      if (!this.fieldItem) {
        return []
      }
      return this.fieldItem.option || []
    },
  },
  mounted() {
    console.log('DecorateFormItem mounted', this.FIELD_DATA)
  },
  methods: {
    handleAttrsChange(val) {
      if (!this.required && val.rules && Array.isArray(val.rules)) {
        val.rules = val.rules.filter((_) => !Object.prototype.hasOwnProperty.call(_, 'required'))
      }
      if (this.required) {
        if (!val.rules || !Array.isArray(val.rules)) {
          val.rules = []
        }
        const rules = val.rules && val.rules.filter((_) => Object.prototype.hasOwnProperty.call(_, 'required'))
        if (rules && rules.length === 0) {
          val.rules.push({ required: true, message: `${val.label}该字段为必填项` })
        }
      }
      return val
    },
  },
}
</script>

<template>
  <el-form-item v-if="isShow" v-bind="handleAttrsChange($attrs)" class="w-[50%] inline-block" :required="required">
    <slot :disabled="disabled" :option="option"></slot>
  </el-form-item>
</template>

<style scoped lang="scss"></style>

<template>
  <div class="inputs">
    <el-cascader
      :props="cascaderProps"
      style="width: 100%"
      v-if="permission_sub != 'n'"
      :disabled="!inputWriteable"
      :options="options"
      :placeholder="placeholder ? placeholder : '请选择'"
      v-model="inputVal"
      ref="cascader"
      @change="handleSelectChange"
      @focus="selectFocus"
      clearable
      filterable
      :name="inputName"
      v-validate="inputValidate"
      v-dynamic-options="{ cache: true }"
    ></el-cascader>
    <ht-field-tail
      :fieldName="inputName"
      v-show="false"
      v-if="permission_sub != 'n'"
      :readonly="false"
      :inputValue="inputVal"
    ></ht-field-tail>
  </div>
</template>

<script>
import hotentUtils from '@/core/hotent-ui-util.js'
import utils from '@/core/utils.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import validateName from '@/mixins/validate-name'
import eipCascaderMixin from '../mixins'

export default {
  name: 'EipCascader',
  mixins: [sub_pio_mixin, validateName, eipCascaderMixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      cascaderProps: {
        value: this.ganged.valueBind || 'value',
        label: this.ganged.labelBind || 'label',
        multiple: this.$props.multiple || false,
        checkStrictly: true,
      },
    }
  },
  methods: {
    handleSelectChange(vals) {
      const items = this.$refs.cascader.getCheckedNodes()
      let labels = ''
      let values = ''
      if (items.length === 1) {
        const item = items[0]
        const { pathLabels, path } = item
        labels = pathLabels.join('/')
        values = path.join('|')
      } else if (items.length > 1) {
        // TODO: 多选逻辑
        const labelsArr = items.map(item => item.pathLabels.join('/'))
        const valuesArr = items.map(item => item.path.join('|'))
        labels = labelsArr.join(',')
        values = valuesArr.join(',')
      }
      console.log(labels, values)
      if (this.setValueConfig && this.setValueConfig.hasOwnProperty('label') && this.setValueConfig.label) {
        hotentUtils.setValueByConfigKey(this, this.setValueConfig, 'label', labels)
      }
      if (this.setValueConfig && this.setValueConfig.hasOwnProperty('value') && this.setValueConfig.value) {
        hotentUtils.setValueByConfigKey(this, this.setValueConfig, 'value', values)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
::v-deep .el-autocomplete {
  display: block;
}
::v-deep .el-cascader .el-input.is-focus .el-input__inner {
  background-color: #fff;
}
::v-deep .el-cascader__tags .el-tag {
  background-color: #ededed;
  color: #333;
}
::v-deep .el-input.is-disabled .el-input__inner {
  color: #333;
}
</style>

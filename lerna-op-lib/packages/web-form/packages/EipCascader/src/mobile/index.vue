<template>
  <div class="inputs">
    <search-cascader
      v-model="inputVal"
      v-if="permission_sub != 'n'"
      :disabled="permission_sub == 'r'"
      :options="options"
      v-dynamic-options="{ cache: true }"
      @change="handleSelectChange"
      :cascader-props="cascaderProps"
    ></search-cascader>
    <ht-field-tail
      :fieldName="inputName"
      v-show="false"
      v-if="permission_sub != 'n'"
      :readonly="!inputWriteable"
      :inputValue="inputVal"
    ></ht-field-tail>
    <input type="hidden" v-model="inputVal" v-validate="inputValidate" :name="inputName" />
  </div>
</template>

<script>
import hotentUtils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import validateName from '@/mixins/validate-name'
import SearchCascader from '@/components/common/SearchCascader/index.vue'
import eipCascaderMixin from '../mixins'

export default {
  name: 'EipCascader',
  mixins: [sub_pio_mixin, validateName, eipCascaderMixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  components: {
    SearchCascader,
  },
  data() {
    return {
      cascaderProps: {
        value: this.ganged.valueBind || 'value',
        text: this.ganged.labelBind || 'label',
        children: 'children',
      },
    }
  },
  methods: {
    handleSelectChange(items) {
      let labels = ''
      let values = ''
      if (items.length === 1) {
        const item = items[0]
        labels = item.map(o => o.label).join('/')
        values = item.map(o => o.value).join('|')
      } else if (items.length > 1) {
        // TODO: 多选逻辑
      }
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
</style>

<template>
  <div>
    <template v-if="permission_sub != 'n'">
      <el-checkbox
        v-model="inputVal"
        v-if="showType == 'checkbox'"
        :true-label="activeValue"
        :false-label="inactiveValue"
        v-validate="inputValidate"
        :disabled="permission_sub == 'r'"
      ></el-checkbox>
      <el-switch
        v-else
        style="display: block"
        v-validate="inputValidate"
        v-model="inputVal"
        active-color="#13ce66"
        inactive-color="#ff4949"
        :active-value="activeValue"
        :inactive-value="inactiveValue"
        :active-text="activeText"
        :inactive-text="inactiveText"
        :disabled="permission_sub == 'r'"
      >
      </el-switch>
    </template>
    <ht-field-tail
      v-if="permission_sub != 'n'"
      v-show="permission_sub == 'b'"
      :fieldName="inputName"
    ></ht-field-tail>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import row_read_only from '@/mixins/row-read-only.js'
export default {
  name: 'eip-switch',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'activeValue',
    'inactiveValue',
    'activeText',
    'inactiveText',
    'showType',
  ],
  mixins: [sub_pio_mixin, row_read_only], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub_sub）
  data() {
    return {
      inputName: null,
      newValidate: null,
    }
  },
  computed: {
    inputVal: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate
      }
      return this.validate
    },
  },
  mounted() {
    if (this.inputVal == '') {
      this.inputVal = this.inactiveValue
    }
  },
  created() {
    this.inputName = this.name ? this.name : utils.getName()
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
::v-deep .el-switch {
  line-height: unset;
  height: unset;
}
</style>

<template>
  <div class="eip-region">
    <template>
      <op-region-select
        :disabled="!inputWriteable"
        v-model="regionName"
        v-validate="inputValidate"
        :name="inputName"
        :type="type"
      ></op-region-select>
      <ht-field-tail
        :fieldName="inputName"
        v-if="permission_sub != 'n'"
        :readonly="!inputWriteable"
        :inputValue="regionName"
      ></ht-field-tail>
    </template>
  </div>
</template>
<script>
import validateName from '@/mixins/validate-name'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import utils from '@/core/hotent-ui-util.js'
export default {
  mixins: [validateName, sub_pio_mixin],
  name: 'eip-region',
  props: {
    validate: [String, Object],
    value: [String, Object],
    placeholder: String,
    permission: String,
    type: Number | String,
  },
  data() {
    return {}
  },
  created() {},
  mounted() {},
  computed: {
    regionName: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission_sub, this.validate, this)
    },
    inputWriteable() {
      return utils.getWriteable(this.permission_sub)
    },
  },
}
</script>

<style lang="scss">
.eip-region .is-disabled .el-input__inner {
  color: #1d1d1d !important;
  cursor: not-allowed;
}
</style>

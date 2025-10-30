<template>
  <div
    v-if="permission_sub != 'n'"
    :class="[
      'inputs',
      formInputsDisplay == 'block'
        ? 'ht-form-inputs__block'
        : 'ht-form-inputs__inline',
    ]"
  >
    <el-time-picker
      v-if="inputWriteable"
      v-model="inputVal"
      v-validate="inputValidate"
      :arrow-control="arrowControl"
      :name="inputName"
      :picker-options="pickerOptions"
      :disabled="disabled"
      :readonly="readonly"
      :editable="editable"
      :clearable="clearable"
      :size="inputSize"
      :start-placeholder="startPlaceholderVal"
      :end-placeholder="endPlaceholderVal"
      :is-range="isRange"
      :range-separator="rangeSeparator"
      :value-format="valueFormat"
      :default-value="defaultValue"
      :placeholder="placeholder"
    ></el-time-picker>
    <ht-field-tail
      :field-name="inputName"
      :readonly="!inputWriteable"
      :input-value="value"
    />
  </div>
</template>
<script>
import HtFieldTail from '../../FieldTail/index'
import locale from '../../../src/mixins/locale.js'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtTimePicker',
  components: {
    HtFieldTail,
  },
  mixins: [locale, permission, inputName, form],
  props: {
    value: String,
    readonly: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: true,
    },
    editable: {
      type: Boolean,
      default: true,
    },
    defaultValue: {
      type: [String, Date],
    },
    valueFormat: {
      type: String,
      default: 'HH:mm:ss',
    },
    rangeSeparator: {
      type: String,
      default: '-',
    },
    pickerOptions: {
      type: Object,
      default() {
        return {}
      },
    },
    arrowControl: {
      type: Boolean,
      default: false,
    },
    isRange: {
      type: Boolean,
      default: false,
    },
    endPlaceholder: {
      type: String,
    },
    startPlaceholder: {
      type: String,
    },
  },
  computed: {
    startPlaceholderVal() {
      return this.startPlaceholder
        ? this.startPlaceholder
        : this.t('ht.date.startTime')
    },
    endPlaceholderVal() {
      return this.endPlaceholder
        ? this.endPlaceholder
        : this.t('ht.date.endTime')
    },
    inputVal: {
      get: function() {
        if (this.value && this.isRange && this.value.constructor == String) {
          return this.value.split(',')
        }
        return this.value
      },
      set: function(val) {
        if (val && this.isRange && val.constructor == Array) {
          this.$emit('input', val.join(','))
          return
        }
        this.$emit('input', val)
      },
    },
  },
}
</script>
<style lang="scss" scoped>
div.inputs.ht-form-inputs__inline {
  width: auto;
}
.inputs {
  div.el-date-editor--timerange[aria-invalid='true'] {
    border-color: #f56c6c;
  }
}
</style>

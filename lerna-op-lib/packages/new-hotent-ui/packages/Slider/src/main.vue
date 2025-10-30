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
    <el-slider
      v-model="inputVal"
      :max="max"
      :step="step"
      :show-input="showInput"
      :disabled="!inputWriteable"
    ></el-slider>
    <!-- 校验 -->
    <input
      v-model="value"
      v-validate="inputValidate"
      type="hidden"
      :name="inputName"
    />
  </div>
</template>
<script>
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtSlider',
  mixins: [permission, inputName, form],
  props: {
    value: [Number, String],
    max: {
      type: Number,
      default: 100,
    },
    defaultValue: {
      type: Number,
      default: 50,
    },
    step: {
      type: Number,
      default: 1,
    },
    showInput: {
      type: Boolean,
      default: false,
    },
  },
  computed: {
    inputVal: {
      get() {
        if (
          this.value !== null &&
          this.value !== undefined &&
          this.value.constructor == String
        ) {
          if (this.value.trim() == '') {
            return 0
          }
          const valueNum = Number(this.value)
          if (isNaN(valueNum)) {
            throw `HtSlider组件的值必须是数字或值为数字的字符串。`
          }
          return valueNum
        }
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
  },
  mounted() {
    if (!this.value) {
      this.inputVal = this.defaultValue
    }
  },
}
</script>

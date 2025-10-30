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
    <el-rate
      v-model="inputVal"
      :max="max"
      :allow-half="allowHalf"
      :show-score="showScore || !inputWriteable"
      :text-color="textColor"
      :disabled="!inputWriteable"
    ></el-rate>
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
  name: 'HtRate',
  mixins: [permission, inputName, form],
  props: {
    value: [Number, String],
    allowHalf: {
      type: Boolean,
      default: false,
    },
    max: {
      type: Number,
      default: 5,
    },
    defaultValue: {
      type: Number,
      default: 5,
    },
    showScore: {
      type: Boolean,
      default: false,
    },
    textColor: {
      type: String,
      default: '#1F2D3D',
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
            throw `HtRate组件的值必须是数字或值为数字的字符串。`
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

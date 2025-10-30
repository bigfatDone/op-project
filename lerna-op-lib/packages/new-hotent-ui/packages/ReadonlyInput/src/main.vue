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
    <el-input
      v-model="inputVal"
      :type="type"
      :size="inputSize"
      :name="inputName"
      :autosize="{ minRows: 1, maxRows: 4 }"
      :style="styles"
      readonly
    ></el-input>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'
import script from '../../../src/mixins/script.js'
import permission from '../../../src/mixins/permission.js'

export default {
  name: 'HtReadonlyInput',
  mixins: [inputName, permission, form, script],
  props: {
    value: [String, Number],
    type: {
      type: String,
      default: 'text',
      validator(val) {
        return ['text', 'textarea'].includes(val)
      },
    },
    styles: {
      type: Object,
    },
  },
  // data() {
  //   return {
  //     inputVal: null,
  //   }
  // },
  computed: {
    inputVal: {
      get() {
        if (utils.isEmpty(this.value)) {
          return ''
        }
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
    },
  },
  mounted() {
    if (this.value != null && this.value != undefined) {
      this.inputVal = this.value
    }
    const result = this.evilJS()

    if (result != null && result != undefined) {
      this.inputVal = result
    }
  },
}
</script>

<template>
  <div
    v-if="permission !== 'n'"
    v-express
    :class="[
      'inputs',
      formInputsDisplay == 'block'
        ? 'ht-form-inputs__block'
        : 'ht-form-inputs__inline',
    ]"
  >
    <ht-input
      v-if="isShowInput"
      v-model="inputVal"
      :size="inputSize"
      :placeholder="placeholder"
      type="text"
      :permission="permission_sub"
    >
      <template v-if="inputWriteable" slot="append">
        <el-button
          btn="btn"
          :size="inputSize"
          type="primary"
          :icon="icon"
          @click="customEvilJS"
        >
          {{ btnName }}
        </el-button>
      </template>
    </ht-input>
    <el-button
      v-else-if="inputWriteable"
      btn="btn"
      :size="inputSize"
      type="primary"
      :icon="icon"
      @click="customEvilJS"
    >
      {{ btnName }}
    </el-button>
  </div>
</template>
<script>
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'
import script from '../../../src/mixins/script.js'

export default {
  name: 'HtButton',
  mixins: [permission, inputName, form, script],
  props: {
    value: [String, Number],
    icon: String,
    btnName: String,
    isShowInput: Boolean,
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
  },
  methods: {
    customEvilJS() {
      const result = this.evilJS()

      if (result != null && result != undefined) {
        this.inputVal = result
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
.button-row {
  margin: 5px 10px;
  float: right;
}
</style>

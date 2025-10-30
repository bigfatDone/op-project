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
    <el-autocomplete
      v-if="inputWriteable && permission_sub != 'n'"
      ref="refName"
      v-model="inputVal"
      v-validate="inputValidate"
      :size="inputSize"
      :name="inputName"
      :style="styles"
      :fetch-suggestions="querySearchAsync"
      :placeholder="placeholder"
      :placement="placement"
      :popper-class="popperClass"
      :trigger-on-focus="triggerOnFocus"
      :select-when-unmatched="selectWhenUnmatched"
      :hide-loading="hideLoading"
      :popper-append-to-body="popperAppendToBody"
      :highlight-first-item="highlightFirstItem"
      @select="opt => $emit('select', opt)"
      @change="value => $emit('change', value)"
    >
      <slot slot="prefix" name="prefix"></slot>
      <slot slot="suffix" name="suffix"></slot>
      <slot slot="prepend" name="prepend"></slot>
      <slot slot="append" name="append"></slot>
      <slot slot-scope="{ item }" :item="item"></slot>
    </el-autocomplete>
    <ht-field-tail
      v-if="permission_sub != 'n'"
      :field-name="inputName"
      :readonly="!inputWriteable"
      :input-value="inputReadonlyVal"
    ></ht-field-tail>
  </div>
</template>

<script>
import utils from '../../../src/utils'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import linkage from '../../../src/mixins/linkage.js'
import ganged from '../../../src/mixins/ganged.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtAutocomplete',
  mixins: [permission, inputName, linkage, ganged, form],
  props: {
    value: String,
    autoTiplist: String,
    styles: Object,
    placement: {
      type: String,
      validator(val) {
        return [
          'top',
          'top-start',
          'top-end',
          'bottom',
          'bottom-start',
          'bottom-end',
          'bottom-start',
        ].includes(val)
      },
    },
    popperClass: String,
    triggerOnFocus: {
      type: Boolean,
      default: true,
    },
    selectWhenUnmatched: {
      type: Boolean,
      default: false,
    },
    hideLoading: {
      type: Boolean,
      default: false,
    },
    popperAppendToBody: {
      type: Boolean,
      default: true,
    },
    highlightFirstItem: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      refName: `autocomplete-${utils.getName()}`,
      options: [],
    }
  },
  computed: {
    inputVal: {
      get: function() {
        return this.value
      },
      set: function(val) {
        this.$emit('input', val)
      },
    },
    inputReadonlyVal: function() {
      if (!this.inputWriteable && this.inputVal.length > 0) {
        var inputValArr = []
        if (this.inputVal && this.options.length > 0) {
          for (var a = 0; a < this.options.length; a++) {
            if (this.options[a].key == this.inputVal) {
              inputValArr.push(this.options[a].value)
              break
            }
          }
        }
        return inputValArr.join(',')
      }
      return this.inputVal
    },
  },
  created() {
    this.options = this.autoTiplist ? JSON.parse(this.autoTiplist) : []
  },
  methods: {
    querySearchAsync(queryString, cb) {
      let options = [].concat(this.options)
      this.doCustomQuery(null, true)
        .then(data => {
          if (data != null || data != undefined) {
            options = data
          }
          var results = queryString
            ? options.filter(this.createStateFilter(queryString))
            : options
          cb(results)
        })
        .catch(() => cb(options))
    },
    createStateFilter(queryString) {
      return state => {
        return state.value.toLowerCase().indexOf(queryString.toLowerCase()) >= 0
      }
    },
    focus() {
      this.$refs[this.refName].focus()
    },
  },
}
</script>

<style lang="scss" scoped>
div[aria-invalid='true'] {
  ::v-deep {
    .el-input__inner,
    .el-input__inner:focus {
      border-color: #f56c6c;
    }
  }
}

.inputs {
  ::v-deep {
    .el-autocomplete {
      width: 100%;
    }
  }
}
</style>

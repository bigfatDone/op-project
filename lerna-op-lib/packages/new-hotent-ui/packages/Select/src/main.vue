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
    <el-select
      v-if="inputWriteable"
      v-model="inputVal"
      v-validate="inputValidate"
      style="width: 100%"
      :name="inputName"
      :size="inputSize"
      :clearable="clearable"
      :disabled="readonly || disabled"
      :placeholder="placeholder"
      :filterable="filterable"
      :allow-create="allowCreate"
      :multiple="multiple"
      @change="change"
      @visible-change="visibleChange"
      @remove-tag="removeTag"
      @clear="handleClear"
      @blur="handleBlur"
      @focus="handleFocus"
    >
      <slot
        v-if="
          optionsAry && optionsAry.constructor == Array && optionsAry.length > 0
        "
        :options="optionsAry"
        :prop-key="propKey"
        :prop-value="propValue"
      >
        <el-option
          v-for="item in optionsAry"
          :key="item[propKey]"
          :label="item[propValue]"
          :value="item[propKey]"
        ></el-option>
      </slot>
    </el-select>
    <ht-field-tail
      :writeable.sync="writeable"
      :field-name="inputName"
      :readonly="!inputWriteable"
      :input-value="inputVal"
      :tag-format-value="tagFormatValue"
    />
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import deepmerge from 'deepmerge'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import linkage from '../../../src/mixins/linkage.js'
import ganged from '../../../src/mixins/ganged.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtSelect',
  mixins: [permission, inputName, linkage, ganged, form],
  props: {
    value: [String, Number, Boolean, Array],
    options: Array,
    selectlist: Array,
    disabled: {
      type: Boolean,
      default: false,
    },
    readonly: {
      type: Boolean,
      default: false,
    },
    multiple: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: false,
    },
    filterable: {
      type: Boolean,
      default: false,
    },
    allowCreate: {
      type: Boolean,
      default: false,
    },
    remoteMethod: Function,
    remote: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      optionsAry: [],
      tagFormatValue: [],
    }
  },
  computed: {
    inputVal: {
      get() {
        if (
          utils.isEmpty(this.value) ||
          !this.optionsAry ||
          this.optionsAry.length == 0
        ) {
          return utils.isEmpty(this.value) ? '' : this.value
        }
        if (this.value.constructor == String) {
          const ary = this.value === '' ? [] : this.value.split(',')
          if (this.inputWriteable) {
            if (this.multiple) {
              return ary
            } else {
              return this.value
            }
          } else {
            // 只读 多选
            if (this.multiple) {
              const ary = this.value === '' ? [] : this.value.split(',')
              let optionVals = []
              let tempAry = deepmerge([], ary, { clone: true })
              ary.forEach(m => {
                this.optionsAry.find(opt => {
                  if (opt[this.propKey] === m) {
                    optionVals.push(opt[this.propValue])
                    tempAry.remove(m)
                  }
                  if (opt.children && opt.children.length > 0) {
                    opt.children.find(childOpt => {
                      if (childOpt[this.propKey] === m) {
                        optionVals.push(childOpt[this.propValue])
                        tempAry.remove(m)
                      }
                    })
                  }
                })
              })
              optionVals = optionVals.concat(tempAry)
                this.tagFormatValue = optionVals // eslint-disable-line
              return ary
            }
            if (this.optionsAry && this.optionsAry.length > 0) {
              let optionVals = []
              let tempAry = deepmerge([], ary, { clone: true })
              ary.forEach(m => {
                this.optionsAry.find(opt => {
                  if (opt[this.propKey] === m) {
                    optionVals.push(opt[this.propValue])
                    tempAry.remove(m)
                  }
                  if (opt.children && opt.children.length > 0) {
                    opt.children.find(childOpt => {
                      if (childOpt[this.propKey] === m) {
                        optionVals.push(childOpt[this.propValue])
                        tempAry.remove(m)
                      }
                    })
                  }
                })
              })
              optionVals = optionVals.concat(tempAry)
                this.tagFormatValue = optionVals // eslint-disable-line
              return this.value
            }
          }
        }
        return this.value
      },
      set(val) {
        let result = ''
        if (this.multiple) {
          if (val && val.constructor === Array && val.length > 0) {
            if (val[0].constructor === Number) {
              throw '多选不支持数字类型'
            }
            result = val.join(',')
          }
        } else {
          result = val
        }
        this.$emit('input', result)
      },
    },
  },
  watch: {
    options: function() {
      this.loadOption()
    },
  },
  mounted() {
    this.loadOption()
  },
  methods: {
    //加载选项
    loadOption: function() {
      // 动态选项
      if (this.ganged && this.ganged.alias) {
        this.dynamicLoadOption()
      } else {
        // 静态选项
        this.optionsAry = this.selectlist
          ? this.selectlist
          : this.options
          ? this.options
          : []
      }
    },
    // 动态加载选项
    dynamicLoadOption() {
      this.doCustomQuery(null, true).then(data => {
        if (data != null || data != undefined) {
          this.optionsAry = data
        }
      })
    },
    change: function(data) {
      let selectObj = this.optionsAry.find(opt => opt[this.propKey] === data)
      this.$emit('change', data, selectObj)
    },
    visibleChange: function(m) {
      this.$emit('visible-change', m)
    },
    removeTag: function(tag) {
      this.$emit('remove-tag', tag)
    },
    handleClear: function() {
      this.$emit('clear')
    },
    handleBlur: function(event) {
      this.$emit('blur', event)
    },
    handleFocus: function(event) {
      this.loadOption()
      this.$emit('focus', event)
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
</style>

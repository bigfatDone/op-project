<template>
  <el-form
    class="op-schema-form"
    ref="opSchemaForm"
    :inline="config.inline"
    :disabled="config.disabled"
    :model="value"
    :label-position="config.labelPosition"
    :label-width="config.labelWidth"
    :size="config.size"
    :validate-on-rule-change="false"
    :status-icon="config.statusIcon"
    :rules="rules"
  >
    <slot name="operate"></slot>
    <el-row v-for="(rowItem, rowIndex) in config.formItemList" :key="rowIndex" :gutter="10">
      <el-col v-for="(colItem, colIndex) in rowItem" :key="colIndex" :span="colItem.span">
        <op-form-item
          v-if="!colItem.hidden"
          :item="colItem"
          :formConfig="config"
          :labelWidth="formConfig.labelWidth"
          :clearValidate="clearValidate"
          :value="value[colItem.key]"
          @input="handleInput($event, colItem.key)"
        />
      </el-col>
      <slot name="row"></slot>
    </el-row>
    <slot></slot>
  </el-form>
</template>
<script>
import OpFormItem from './FormItem'
import getData from '@/api/tableList.js'
import { Base64 } from 'js-base64'
import { isBase64 } from '@/helper/util'
export default {
  components: {
    OpFormItem,
  },
  props: {
    formConfig: {
      type: Object,
      default: () => {},
    },
    value: {
      type: Object,
      default: () => {},
    },
    resource: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      loading: false,
    }
  },
  watch: {
    value: {
      deep: true,
      handler(newV, oldV) {
        this.formConfig.formItemList.forEach((it) => {
          it.forEach((i) => {
            if (i.combination && newV[i.combination.key] != oldV[i.combination.key]) {
              newV[i.key] = undefined
              i.options = []
              if (newV[i.combination.key]) {
                this.resource.customApi.forEach((item) => {
                  getData(item.url, item.methods, {
                    [i.combination.param]: newV[i.combination.key],
                  }).then((res) => {
                    let data = res && res.records
                    if (i.key == item.name) {
                      i.options = data.map((value) => {
                        return {
                          label: value[i.config.label],
                          value: value[i.config.value],
                        }
                      })
                    }
                  })
                })
              }
            }
          })
        })
      },
    },
  },
  computed: {
    rules({ formConfig }) {
      const formItemList = formConfig.formItemList || []
      return formItemList.reduce((ele, item) => {
        return Object.assign(ele, { ...this.getRules(item) })
      }, {})
    },
    config({ formConfig }) {
      const defaultConfig = {
        inline: false,
        labelPosition: 'right',
        labelWidth: '100px',
        size: 'mini',
        statusIcon: false,
      }
      return Object.assign({}, defaultConfig, formConfig)
    },
  },
  created() {
    this.setDefaultValue()
    this.initOptions()
  },
  methods: {
    getRules(list) {
      return list.reduce((ele, item) => {
        if (item.rules) {
          item.rules.forEach((it) => {
            if (it.regulate) {
              it.required = it.regulate(this.value)
            }
          })
          ele[item.key] = item.rules
        }
        return ele
      }, {})
    },
    setDefaultValue() {
      const formData = this.value
      this.formConfig.formItemList.forEach((item) => {
        item.forEach(({ key, value }) => {
          if (key && (formData[key] === undefined || formData[key] === null)) {
            let defaultV = value
            if (isBase64(value)) {
              defaultV = eval(Base64.decode(value))
            }
            formData[key] = typeof defaultV == 'function' ? defaultV() : defaultV
          }
        })
      })
      this.$emit('input', formData)
    },
    clearValidate() {
      this.$refs.opSchemaForm.clearValidate()
    },
    handleInput(val, key) {
      this.$emit('input', { ...this.value, [key]: val })
    },
    validate() {
      return new Promise((resolve, reject) => {
        this.$refs.opSchemaForm.validate((valid) => {
          if (valid) {
            resolve(valid)
          } else {
            reject(valid)
          }
        })
      })
    },
    initOptions() {
      if (this.resource && this.resource.optionsApi) {
        this.resource.optionsApi.forEach((item) => {
          getData(item.url, item.methods, {}).then((res) => {
            this.formConfig.formItemList.forEach((it) => {
              it.forEach((i) => {
                if (i.key == item.name) {
                  i.options = res.map((value) => {
                    return {
                      label: value[i.config.label],
                      value: value[i.config.value],
                    }
                  })
                }
              })
            })
          })
        })
      }
    },
  },
}
</script>
<style lang="postcss">
.op-schema-form {
  .el-form-item {
    margin-bottom: 10px !important;
  }
  .el-date-editor.el-input {
    width: 100%;
  }
  .el-select {
    display: block !important;
  }
}
</style>

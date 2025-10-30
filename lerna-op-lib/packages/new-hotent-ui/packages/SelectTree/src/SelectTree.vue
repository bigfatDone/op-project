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
      v-if="inputWriteable && ganged"
      ref="treeselect"
      v-model="inputVal"
      v-validate="inputValidate"
      style="width: 100%"
      :name="inputName"
      :size="inputSize"
      :clearable="clearable"
      :placeholder="placeholder"
      :filterable="filterable"
      :filter-method="filterMethod"
      :multiple="multiple"
      @clear="() => $emit('clear')"
      @remove-tag="handleSelectTagRemove"
      @focus="selectBlur"
    >
      <el-option
        v-for="item in tempoptions"
        v-show="false"
        :key="item.key"
        :value="item.key"
        :label="item.value"
      ></el-option>
      <el-option value disabled>
        <el-tree
          ref="treeselectElTree"
          node-key="key"
          :data="options"
          :highlight-current="true"
          :default-expand-all="true"
          :expand-on-click-node="false"
          :props="defaultProps"
          :indent="indent"
          :filter-node-method="filterNode"
          :show-checkbox="multiple"
          :check-strictly="!cascade"
          @check="handleNodeClick"
          @node-click="handleNodeClick"
          @check-change="handleCheckChange"
        ></el-tree>
      </el-option>
    </el-select>

    <ht-select
      v-if="inputWriteable && !ganged"
      ref="selected"
      v-model="inputVal"
      :validate="inputValidate"
      :options="options"
      :name="inputName"
      :size="inputSize"
      :clearable="clearable"
      :placeholder="placeholder"
      :filterable="filterable"
      reserve-keyword
      :multiple="multiple"
      :permission="permission_sub"
      @click.native="clickNative"
      @blur="selectBlur"
    />
    <ht-field-tail
      :field-name="inputName"
      :readonly="!inputWriteable"
      input-value
      :tag-format-value="labelValue"
    />
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import linkage from '../../../src/mixins/linkage.js'
import ganged from '../../../src/mixins/ganged.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtSelectTree',
  mixins: [permission, inputName, linkage, ganged, form],
  props: {
    value: String,
    selectlist: Array,
    multiple: {
      type: Boolean,
      default: false,
    },
    clearable: {
      type: Boolean,
      default: true,
    },
    indent: {
      type: Number,
      default: 8,
    },
    filterable: {
      type: Boolean,
      default: false,
    },
    customQuery: Object,
    cascade: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      options: [],
      tempoptions: [],
      tagFormatValue: [],
      defaultProps: {
        children: 'children',
        label: 'value',
      },
    }
  },
  computed: {
    inputVal: {
      get() {
        if (this.multiple) {
          if (this.value) {
            return this.value.split(',')
          } else {
            return []
          }
        } else if (this.value || this.value === 0) {
          return this.value + ''
        } else {
          return this.value
        }
      },
      set(val) {
        if (this.multiple) {
          this.$emit('input', val.join(','))
        } else {
          this.$emit('input', val)
          if (!this.multiple && val) {
            //判断对话框是否绑定了关联查询
            if (
              this.customQuery &&
              this.customQuery.custQueryJson &&
              this.customQuery.custQueryJson.length > 0
            ) {
              let custQueryJson = this.customQuery.custQueryJson
              for (let i = 0; i < custQueryJson.length; i++) {
                if (custQueryJson[i].conditionfield.length > 0) {
                  this.doSubCustomQuery(custQueryJson[i])
                } else {
                  console.error(
                    '[' +
                      custQueryJson[i].comment +
                      ']关联查询取值参数未绑定表单字段'
                  )
                }
              }
            }
          }
        }
      },
    },
    labelValue() {
      const labelAry = []
      this.tempoptions.forEach(opt => {
        if (this.multiple) {
          if (this.inputVal.some(v => v == opt.key)) {
            labelAry.push(opt.value)
          }
        } else {
          if (opt.key == this.inputVal) {
            labelAry.push(opt.value)
            return
          }
        }
      })
      return labelAry
    },
  },
  created() {
    this.loadOption()
  },
  methods: {
    handleSelectTagRemove(value) {
      this.$refs.treeselectElTree.setChecked(value, false, this.cascade)
    },
    //判断对象里面的值是否为空
    objIsEmpty(obj) {
      for (let key in obj) {
        if (obj[key]) {
          return false
        }
      }
      return true
    },
    // 加载选项
    loadOption() {
      if (this.ganged && this.ganged.alias) {
        this.dynamicLoadOption()
      } else {
        this.options = this.selectlist ? this.selectlist : []
      }
    },
    // 动态加载选项
    dynamicLoadOption() {
      this.doCustomQuery(null, false).then(data => {
        if (data && this.ganged.PId) {
          data = utils.tile2nest(
            data,
            this.ganged.valueBind || 'key',
            this.ganged.PId
          )
        }
        this.tempoptions = []
        this.addSelectList(data)
        this.options = data
      })
    },
    doSubCustomQuery() {
      //TODO 实现关联子查询
    },
    clickNative: function() {
      this.loadOption()
    },
    selectBlur: function() {
      this.loadOption()
    },
    handleCheckChange() {
      if (this.multiple) {
        let checkedNodes = this.$refs.treeselectElTree.getCheckedNodes()
        let modelValue = []
        this.tempoptions = checkedNodes
        for (let data of checkedNodes) {
          modelValue.push(data.key)
        }
        this.$emit('input', modelValue.join(','))
      }
    },
    handleNodeClick(data) {
      if (!this.multiple) {
        this.$emit('input', data.key)
        if (data.key) {
          //判断对话框是否绑定了关联查询
          if (
            this.customQuery &&
            this.customQuery.custQueryJson &&
            this.customQuery.custQueryJson.length > 0
          ) {
            let custQueryJson = this.customQuery.custQueryJson
            for (let i = 0; i < custQueryJson.length; i++) {
              if (custQueryJson[i].conditionfield.length > 0) {
                this.doSubCustomQuery(custQueryJson[i])
              } else {
                console.error(
                  '[' +
                    custQueryJson[i].comment +
                    ']关联查询取值参数未绑定表单字段'
                )
              }
            }
          }
        }
        this.$refs.treeselect.blur()
        setTimeout(() => {
          this.$validator.validate()
        })
      } else if (this.multiple) {
        let checkedNodes = this.$refs.treeselectElTree.getCheckedNodes()
        let modelValue = []
        this.tempoptions = checkedNodes
        for (let data of checkedNodes) {
          modelValue.push(data.key)
        }
        this.$emit('input', modelValue.join(','))
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return data.value.indexOf(value) !== -1
    },
    filterMethod(query) {
      this.$refs.treeselectElTree.filter(query)
    },
    addSelectList(list) {
      let valueFiled =
        (this.ganged.valueBind || '') == 'key' ? '' : this.ganged.valueBind
      let labelFiled =
        (this.ganged.labelBind || '') == 'value' ? '' : this.ganged.labelBind
      if (list && list.length > 0) {
        list.forEach(l => {
          if (valueFiled) {
            l['key'] = l[valueFiled]
          }
          if (labelFiled) {
            l['value'] = l[labelFiled]
          }
          this.tempoptions.push(l)
          if (l.children) {
            this.addSelectList(l.children)
          }
        })
      }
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

.el-select-dropdown__item.hover,
.el-select-dropdown__item:hover {
  background-color: #fff;
}

.el-select-dropdown__item {
  font-size: 14px;
  padding: 0 8px;
  position: relative;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #606266;
  height: 100%;
  line-height: 34px;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  cursor: pointer;
}

li.el-select-dropdown__item.selected {
  font-weight: normal;
}
</style>

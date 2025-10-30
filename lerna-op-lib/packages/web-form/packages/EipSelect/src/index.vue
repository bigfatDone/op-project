<template>
  <div class="inputs">
    <ht-select
      style="width: 100%"
      :validate="validate"
      :options="options"
      :name="inputName"
      v-model="inputVal"
      size="small"
      clearable
      :props="{ key: 'value', value: 'label' }"
      :placeholder="placeholder"
      :filterable="filterable"
      :allow-create="allowCreate"
      reserve-keyword
      :multiple="multiple"
      :linkage="linkage"
      ref="selected"
      @focus="selectFocus"
      @blur="selectBlur"
      @change="selectChange"
      :permission="permission_sub"
      v-dynamic-options="{ cache: true }"
      v-related-query="{ cache: true }"
    >
      <template>
        <el-option
          v-for="item in this.options"
          :key="item.value"
          :label="setLabel(item)"
          :value="item.value"
        ></el-option>
      </template>
    </ht-select>
  </div>
</template>
<script>
import utils from '@/core/utils.js'
import hotentUtils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import { formControlEvent } from '@/bus/CustomEvent'

export default {
  name: 'eip-select',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'multiple',
    'selectlist',
    'linkage',
    'ganged',
    'setValueConfig',
    'labelWithValue',
    'filterable',
    'allowCreate',
    'placeholder',
    'customQuery',
    'relatedQuery',
    'setFirstOptionVal',
  ],
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      options: [],
      newValidate: null,
      filterFunc: null,
    }
  },
  watch: {
    value(nval, oval) {
      if (nval) {
        this.addCreateOption(nval)
      }
      // 如果出现值并不是options的选项，则清空
      if (this.multiple) {
        if (nval) {
          let vals = nval.split(',')
          vals = vals.filter(x => this.options.some(o => o.value === x))
          const pInst = hotentUtils.getOnlineFormInstance(this)
          const path = this.$attrs['model-name']
          hotentUtils.setValueByKeyPaths(pInst, path, vals.join(','))
        }
      } else {
        if (nval && !this.options.some(o => o.value === nval)) {
          const pInst = hotentUtils.getOnlineFormInstance(this)
          const path = this.$attrs['model-name']
          hotentUtils.setValueByKeyPaths(pInst, path, '')
        }
      }
    },
  },
  computed: {
    inputVal: {
      get: function () {
        if (this.value || this.value === 0) {
          this.relatedQueryLoad() // 触发绑定的关联查询
          return this.value + ''
        }
        return this.value
      },
      set: function (val) {
        this.$emit('input', val)

        if (val != '') {
          this.relatedQueryLoad() // 触发绑定的关联查询
        }
      },
    },
    inputWriteable: function () {
      return utils.getWriteable(this.permission_sub)
    },
    inputValidate: function () {
      if (this.newValidate) {
        return this.newValidate
      }
      var validateObj = this.$store.state.webFormIndex.validate
      return utils.addRequiredOrNot(this.permission_sub, this.validate, validateObj, this)
    },
    inputName: function () {
      let labeldesc = ''
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text
        return this.name ? this.name : utils.getName() + '-' + labeldesc
      } else {
        return this.name ? this.name : utils.getName()
      }
    },
  },
  mounted() {
    this.loadOption(true)
  },
  created() {
    // 动态选项所绑定的关联查询返回了查询结果
    this.$on('dynamic-options:update', this.dynamicOptionResponse)
    this.$validator = this.$root.$validator
  },
  methods: {
    setDefaultValue(val) {
      if (val) {
        this.inputVal = val
      } else {
        // FIXME: 这里去除了只有一个options时默认选中的逻辑，改成通过配置拿到默认值
        if (this.setFirstOptionVal && !this.value) {
          if (this.options.length > 0) {
            this.inputVal = this.options[0].value
            this.selectChange(this.options[0].value, this.options[0])
          } else {
            this.inputVal = ''
          }
        }
      }
    },
    setLabel(item) {
      return this.labelWithValue ? item.label + ' - ' + item.value : item.label
    },
    selectBlur: function () {
      this.$emit('blur')
    },
    selectFocus: function () {
      this.loadOption()
      this.$emit('focus')
    },
    selectChange(data, selectObj) {
      // FIXME: ht-select没有考虑多选时的selectObj，太坑了！
      let _selectObj = null
      if (!selectObj) {
        selectObj = {
          label: data,
          value: data,
        }
      }
      if (this.multiple) {
        const _labelList = this.options.reduce((prev, next) => {
          if (data.includes(next.value)) {
            prev.push(next.label)
          }
          return prev
        }, [])
        _selectObj = {
          value: data.join(','),
          label: _labelList.join(','),
        }
      } else {
        _selectObj = selectObj
      }

      let { index } = hotentUtils.getSubScopeElAndIndex(this.$el)
      formControlEvent('eip-select', this, {
        index,
        val: _selectObj.value,
        attr: this.$attrs['model-name'],
      })

      if (this.setValueConfig && this.setValueConfig.hasOwnProperty('label') && this.setValueConfig.label) {
        hotentUtils.setValueByConfigKey(this, this.setValueConfig, 'label', _selectObj.label)
      }
      if (this.setValueConfig && this.setValueConfig.hasOwnProperty('value') && this.setValueConfig.value) {
        hotentUtils.setValueByConfigKey(this, this.setValueConfig, 'value', _selectObj.value)
      }
    },
    //加载选项
    loadOption: function (isMounted) {
      // 动态选项
      if (this.ganged && this.ganged.alias) {
        // 如果是初始化，且该动态选项配置了初始化不加载数据，则跳过动态选项的加载
        if (isMounted && this.ganged.noInit && this.ganged.noInit == 'true') {
          return
        }
        this.dynamicLoadOption()
      } else {
        // 静态选项
        let _selectList = this.selectlist.map(item => {
          return {
            label: item.value,
            value: item.key,
          }
        })
        // 根据脚本过滤静态选项
        if (this.filterFunc) {
          _selectList = this.filterFunc(_selectList)
        }
        this.options = [..._selectList] || []
        this.setDefaultValue()
      }
    },
    addCreateOption(val) {
      if (this.allowCreate && this.options.every(item => item.value !== val)) {
        this.options.unshift({
          label: val,
          value: val,
        })
      }
    },
    // 准备查询参数
    prepareLoadParams: function (condition) {
      let params = {}
      if (condition && !hotentUtils.isEmpty(condition)) {
        // 获取当前控件是否在子表某行中
        let { index } = hotentUtils.getSubScopeElAndIndex(this.$el)

        //const pInst = utils.getOnlineFormInstance(this);
        let formElementAry = document.getElementsByName('online-form')
        //dom 树还未加载完,没获取到
        if (formElementAry.length == 0) {
          //判断是否在业务数据模板中
          var dataviewInst = null
          try {
            //如果获取失败，说明不在表单列表界面下
            dataviewInst = utils.getInstanceByTag(this, 'ht-dataview-runtime-template')
          } catch (error) {
            return
          }
          if (dataviewInst.length == 0) {
            return
          } else if (dataviewInst.searchForm) {
            Object.keys(condition).forEach(k => {
              let val = null
              Object.keys(dataviewInst.searchForm).forEach(s => {
                // 主表
                if (s == condition[k]) {
                  val = dataviewInst.searchForm[s]
                }
                if (!hotentUtils.isEmpty(val)) {
                  params[k] = val
                }
              })
            })
            return params
          } else {
            return
          }
        }
        const pInst = formElementAry[0].__vue__
        Object.keys(condition).forEach(k => {
          let val = null
          // 主表
          if (index == null) {
            val = utils.getValueByPath(pInst, condition[k])
          }
          // 子表
          else {
            val = utils.getValueByPath(pInst, condition[k], index)
          }
          if (!hotentUtils.isEmpty(val)) {
            params[k] = val
          }
        })
      }
      return params
    },
    // 动态加载选项
    dynamicLoadOption: function () {
      const params = this.prepareLoadParams(this.ganged.bind)
      this.$emit('dynamic-options:load', this.ganged.alias, params)
    },
    // 动态加载选项返回值处理
    dynamicOptionResponse: function (alias, data) {
      if (this.ganged && this.ganged.alias == alias && this.ganged.valueBind && this.ganged.labelBind) {
        this.options = []
        if (data && data.constructor == Array && data.length > 0) {
          data.forEach(d => {
            this.options.push({
              value: d[this.ganged.valueBind] + '',
              label: d[this.ganged.labelBind] + '',
            })
          })
          this.setDefaultValue()
        }
      } else if (this.ganged && this.ganged.alias && (!this.ganged.valueBind || !this.ganged.labelBind)) {
        let name = this.inputName
        this.$message.error(`下拉框【${name.split('-')[1]}】配置了动态选项，但是没有正确的配置选项绑定关系。`)
      }
    },
    // 触发绑定的关联查询
    relatedQueryLoad: function () {
      if (this.relatedQuery && this.relatedQuery.constructor == Array && this.relatedQuery.length > 0) {
        // 遍历所有的关联查询，逐个触发
        this.relatedQuery.forEach(q => {
          const params = this.prepareLoadParams(q.condition)
          this.$emit('related-query:load', q.alias, params, q.result)
        })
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
</style>

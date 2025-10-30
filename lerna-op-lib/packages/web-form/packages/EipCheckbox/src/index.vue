<template>
  <div class="inputs">
    <ht-checkbox
      v-model="inputVal"
      :options="options"
      :option-layout="optionLayout"
      :validate="inputValidate"
      :name="inputName"
      :linkage="linkage"
      :disabled="disabled"
      :style="styles"
      :permission="checkBoxPermission"
      v-dynamic-options="{ cache: true }"
    />
  </div>
</template>
<script>
import utils from '@/core/utils.js'
import hotentUtils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'

export default {
  name: 'eip-checkbox',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'cklist',
    'linkage',
    'ganged',
    'styles',
    'optionLayout',
  ],
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      options: [],
    }
  },
  computed: {
    inputVal: {
      get: function() {
        return this.value
      },
      set: function(val) {
        /**
         * FIXME: 这里出现一种业务场景需要兼容，后续要拓展switch的交互
         * 当chekcbox只有一个值，要兼容选中值时只拿选项值，不选中时，默认字符串'0'
         */
        let _newVal = ''
        _newVal = this.checkOneOptions(val)
        this.$emit('input', _newVal)
      },
    },
    inputValidate: function() {
      var validateObj = this.$store.state.webFormIndex.validate
      return utils.addRequiredOrNot(
        this.permission_sub,
        this.validate,
        validateObj,
        this
      )
    },
    disabled() {
      const hasNoneLabel = this.options.some(item => !item.value)
      return this.permission_sub && this.permission_sub === 'r' && hasNoneLabel
    },
    checkBoxPermission() {
      return this.disabled ? 'w' : this.permission_sub
    },
    inputName: function() {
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
    const _me = this
    const exp = this.linkage
    if (
      exp &&
      exp.length > 0 &&
      (this.$parent.isView || this.$parent.$parent.$parent.isView)
    ) {
      const pInst = utils.getOnlineFormInstance(_me)
      _me.traces = {}

      exp.forEach(m => {
        m.effect.forEach(m => {
          const path = `permission.fields.${m.target}`
          const oldVal = utils.getValueByPath(pInst, path)
          _me.traces[path] = oldVal
        })

        _me.$watch(
          'inputVal',
          function(newVal, oldVal) {
            if (newVal !== oldVal) {
              newVal.forEach(newValue => {
                if (newValue === m.value) {
                  m.effect.forEach(ef => {
                    const p = `permission.fields.${ef.target}`
                    let val = _me.traces[p]
                    _me.$store.dispatch('index/linkageValidate', ef)
                    utils.setValueByPath(pInst, p, ef.type)
                  })
                }
              })
            }
          },
          { immediate: true }
        )
      })
    }
    this.loadOption()
  },
  created() {
    // 动态选项所绑定的关联查询返回了查询结果
    this.$on('dynamic-options:update', this.dynamicOptionResponse)
    this.$validator = this.$root.$validator
  },
  methods: {
    checkOneOptions(val) {
      if (this.options.length === 1 && !this.options[0].value) {
        if (val && val.split(',').length > 1) {
          // 存在2个值
          return this.options[0].key
        } else {
          if (val === this.options[0].key) {
            return val
          } else {
            return '0'
          }
        }
      } else {
        return val
      }
    },
    //加载选项
    loadOption: function() {
      // 动态选项
      if (this.ganged && this.ganged.alias) {
        this.dynamicLoadOption()
      } else {
        // 静态选项
        this.options = this.cklist ? JSON.parse(this.cklist) : []
      }
    },
    // 动态加载选项
    dynamicLoadOption: function() {
      const params = this.prepareLoadParams(this.ganged.bind)
      this.$emit('dynamic-options:load', this.ganged.alias, params)
    },
    // 准备查询参数
    prepareLoadParams: function(condition) {
      let params = {}
      if (condition && !hotentUtils.isEmpty(condition)) {
        // 获取当前控件是否在子表某行中
        let { index } = hotentUtils.getSubScopeElAndIndex(this.$el)

        const pInst = utils.getOnlineFormInstance(this)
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
    // 动态加载选项返回值处理
    dynamicOptionResponse: function(alias, data) {
      if (
        this.ganged &&
        this.ganged.alias == alias &&
        this.ganged.valueBind &&
        this.ganged.labelBind
      ) {
        this.options = []
        if (data && data.constructor == Array && data.length > 0) {
          data.forEach(d => {
            let key = d[this.ganged.valueBind]
            if (key.constructor != String) {
              key = key.toString()
            }
            this.options.push({
              key: key,
              value: d[this.ganged.labelBind],
            })
          })
        }
      } else if (
        this.ganged &&
        this.ganged.alias &&
        (!this.ganged.valueBind || !this.ganged.labelBind)
      ) {
        this.$message.error(
          `下拉框【${this.inputName}】配置了动态选项，但是没有正确的配置选项绑定关系。`
        )
      }
    },
  },
}
</script>
<style lang="scss" scoped>
label.el-checkbox {
  margin: 1px 30px 0 0;
}

div.el-checkbox-group[aria-invalid='true'] {
  border: 1px solid #f56c6c;
  padding: 0 0 10px 10px;
}
</style>

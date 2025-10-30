import utils from '@/core/utils.js'
import hotentUtils from '@/core/hotent-ui-util.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import validateName from '@/mixins/validate-name'
export default {
  name: 'EipCascader',
  props: [
    'validate',
    'value',
    'name',
    'permission',
    'atter',
    'inputType',
    'placeholder',
    'ganged',
    'multiple',
    'setValueConfig',
    'immediate',
  ],
  mixins: [sub_pio_mixin, validateName], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  data() {
    return {
      options: [],
      _customOptions: null,
    }
  },
  computed: {
    inputVal: {
      get() {
        if (this.value) {
          if (!this.$props.multiple) {
            const cascaderVal = this.value.split('|')
            return cascaderVal
          } else {
            const finalValList = this.value.split(',')
            const cascaderVal = finalValList.map(item => item.split('|'))
            return cascaderVal
          }
        } else {
          return []
        }
      },
      set(val) {
        if (this.$props.multiple) {
          const finalValList = val.map(item => item.join('|'))
          const _str = finalValList.join(',')
          this.$emit('input', _str)
        } else {
          const _str = val.join('|')
          this.$emit('input', _str)
        }
      },
    },
    inputWriteable: function () {
      return utils.getWriteable(this.permission_sub)
    },
    inputValidate: function () {
      // var validateObj = this.$store.state.webFormIndex.validate
      return utils.addRequiredOrNot(this.permission_sub, this.validate, {}, this)
    },
    dynamicGetOptions() {
      return this.ganged && this.ganged.alias && this.ganged.valueBind && this.ganged.labelBind
    },
  },
  created() {
    if (this.dynamicGetOptions) {
      // const msg = `级联控件【${this.inputName}】未正确的设置选项配置`
      // this.$message.error(msg)
      // throw msg
      this.$on('dynamic-options:update', this.dynamicOptionResponse)
    }
    // 动态选项所绑定的关联查询返回了查询结果
  },
  mounted() {
    if (this._customOptions) {
      this.options = this._customOptions
    } else if (this.dynamicGetOptions && this.immediate) {
      this.dynamicLoadOption()
    }
  },
  methods: {
    selectFocus: function () {
      this.loadOption()
      this.$emit('focus')
    },
    setCustomOptions(list) {
      this._customOptions = list
      this.options = list
    },
    loadOption: function () {
      this.dynamicLoadOption()
    },
    // 动态加载选项
    dynamicLoadOption: function () {
      setTimeout(() => {
        const params = this.prepareLoadParams(this.ganged.bind)
        this.$emit('dynamic-options:load', this.ganged.alias, params)
      }, 0)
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
    // 动态加载选项返回值处理
    dynamicOptionResponse(alias, data) {
      function handleTreeData(nodes) {
        nodes.forEach(node => {
          if (!node.children || node.children.length === 0) {
            delete node.children
          } else {
            node.disabled = true
            handleTreeData(node.children)
          }
        })
      }
      handleTreeData(data)
      // const oldOptions = JSON.stringify(this.options)
      // const newOptions = JSON.stringify(data && data.length === 1 ? data[0].children : data)
      // if (oldOptions !== newOptions) {
      //   this.inputVal = []
      // }
      this.options = data && data.length === 1 ? data[0].children : data
    },
  },
}

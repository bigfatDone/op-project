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
    <el-input
      v-if="inputWriteable && type != 'number'"
      ref="inputEle"
      v-model="inputVal"
      v-validate="inputValidate"
      :type="type"
      :size="inputSize"
      :style="inputWidth"
      :name="inputName"
      :placeholder="placeholder"
      :clearable="clearable"
      :show-password="showPassword"
      :disabled="disabled"
      :readonly="readonly"
      :rows="rowsVal"
      :cols="colsVal"
      :min="min"
      :max="max"
      :autosize="autosize"
      :tabindex="tabindex"
      :prefix-icon="prefixIcon"
      :suffix-icon="suffixIcon"
      :minlength="minlength"
      :maxlength="maxlength"
      :show-word-limit="showWordLimit"
      @blur="handleBlur"
      @focus="handleFocus"
      @change="handleChange"
      @input="handleInput"
      @clear="handleClear"
    >
      <slot slot="prefix" name="prefix"></slot>
      <slot slot="suffix" name="suffix"></slot>
      <slot slot="prepend" name="prepend"></slot>
      <slot slot="append" name="append"></slot>
    </el-input>
    <el-input-number
      v-if="inputWriteable && type == 'number'"
      ref="inputEle"
      v-model="inputVal"
      v-validate="inputValidate"
      :type="type"
      :controls-position="controlsPosition"
      :size="inputSize"
      :style="inputWidth"
      :name="inputName"
      :placeholder="placeholder"
      :clearable="clearable"
      :disabled="disabled"
      :readonly="readonly"
      :min="min"
      :max="max"
      :step="step"
      :step-strictly="stepStrictly"
      :precision="precision"
      @blur="handleBlur"
      @focus="handleFocus"
      @change="handleChange"
    />
    <ht-field-tail
      :field-name="inputName"
      :readonly="!inputWriteable"
      :input-value="inputVal"
    ></ht-field-tail>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import FormMath from '../../../src/math.js'
import HtFieldTail from '../../FieldTail/index'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtInput',
  components: {
    HtFieldTail,
  },
  mixins: [permission, inputName, form],
  props: {
    value: [String, Number],
    controlsPosition: {
      type: String,
      default: 'right',
    },
    width: [String, Number],
    clearable: {
      type: Boolean,
      default: true,
    },
    showPassword: {
      type: Boolean,
      default: false,
    },
    mathExp: String,
    type: {
      type: String,
      default: 'text',
    },
    dateCalcExp: Object,
    readonly: {
      type: Boolean,
      default: false,
    },
    disabled: {
      type: Boolean,
      default: false,
    },
    min: Number,
    max: Number,
    step: {
      type: Number,
      default: 1,
    },
    stepStrictly: {
      type: Boolean,
      default: false,
    },
    precision: Number,
    cols: {
      type: Number,
      default: 60,
    },
    rows: {
      type: Number,
      default: 2,
    },
    autosize: {
      type: [Boolean, Object],
      default: false,
    },
    prefixIcon: String,
    suffixIcon: String,
    tabindex: String,
    minlength: {
      type: Number,
    },
    maxlength: {
      type: Number,
    },
    showWordLimit: {
      type: Boolean,
      default: false,
    },
    format: {
      type: Function,
    },
    formatWhenReadonly: {
      type: Boolean,
      default: true,
    },
    filterthousandBit: {
      type: Boolean,
      default: false,
    },
    filtercurrency: {
      type: Boolean,
      default: false,
    },
    configAttributes: Object,
  },
  data() {
    return {
      unwatchAry: [],
      morphing: false,
      tempInputVal: null,
    }
  },
  computed: {
    inputVal: {
      get() {
        if (this.morphing && this.tempInputVal !== null) {
          return this.tempInputVal
        }
        if (utils.isEmpty(this.value)) {
          return ''
        }
        return this.value
      },
      set(val) {
        // 格式化显示时不更新到value属性上
        !this.morphing && this.$emit('input', val)
      },
    },
    colsVal: function() {
      return this.type == 'textarea' ? this.cols : null
    },
    rowsVal: function() {
      return this.type == 'textarea' ? this.rows : null
    },
    inputWidth: function() {
      return this.width
        ? typeof this.width == 'string'
          ? { width: this.width }
          : { width: `${this.width}px` }
        : null
    },
  },
  watch: {
    value: function() {
      if (this.morphing && this.tempInputVal !== null) {
        this.enterMorph()
      }
    },
    inputWriteable: function(newVal, oldVal) {
      if (newVal != oldVal) {
        if (!newVal) {
          // 只读时是否保持格式化显示
          this.formatWhenReadonly ? this.enterMorph() : this.exitMorph()
        } else {
          this.enterMorph()
        }
      }
    },
  },
  mounted() {
    const _me = this
    const exp = this.mathExp
    const formVm = utils.getOnlineFormInstance(_me)
    //初始化流水号配置
    this.initIdentity(_me, formVm)

    // 数学运算表达式
    if (exp) {
      let elAttr = this.$vnode.data.model.expression
      if (this.modelExpression) {
        elAttr = this.modelExpression
      }
      const fields = FormMath.parseFuncexpField(exp)
      formVm.$on(elAttr, function(args) {
        if (args.hasOwnProperty('index')) {
          const { subScopeEl, index } = utils.getSubScopeElAndIndex(_me.$el)
          if (subScopeEl != null && index === null) {
            throw '要计算子表行数据的输入框不在包含data-subname属性的元素中.'
          }
          if (index == args.index) {
            _me.$emit('input', args.result)
          }
        } else {
          _me.$emit('input', args.result)
        }
      })
      fields.forEach(ele => {
        if (formVm.watchMap.has(ele)) {
          let ary = formVm.watchMap.get(ele)
          ary.push({ target: elAttr, exp })
          formVm.watchMap.set(ele, ary.unique('target'))
        } else {
          formVm.watchMap.set(ele, [{ target: elAttr, exp }])
        }
      })
    }
    // 日期计算表达式
    if (this.dateCalcExp) {
      // 计算日期间隔
      let handleDateCalc = function(startVal, endVal) {
        _me.$emit(
          'input',
          utils.dateCalc(startVal, endVal, _me.dateCalcExp.diffType)
        )
      }
      // 获取是否在子表中每一行进行日期计算
      const { subScopeEl, index } = utils.getSubScopeElAndIndex(_me.$el)
      if (subScopeEl) {
        const startScope = utils.getSubInputScopeByModelExpression(
          subScopeEl,
          this.dateCalcExp.start
        )
        const endScope = utils.getSubInputScopeByModelExpression(
          subScopeEl,
          this.dateCalcExp.end
        )
        // 对于子表中某行的日期计算，需要找到日期控件对应的vm实例
        startScope.$watch(
          'inputVal',
          function(newVal, oldVal) {
            if (newVal !== oldVal) {
              handleDateCalc(startScope.value, endScope.value)
            }
          },
          { immediate: false }
        )
        endScope.$watch(
          'inputVal',
          function(newVal, oldVal) {
            if (newVal !== oldVal) {
              handleDateCalc(startScope.value, endScope.value)
            }
          },
          { immediate: false }
        )
      } else {
        let cb = function(newVal, oldVal) {
          if (newVal !== oldVal) {
            let startVal = utils.getValueByPath(
              formVm,
              _me.dateCalcExp.start,
              index
            )
            let endVal = utils.getValueByPath(
              formVm,
              _me.dateCalcExp.end,
              index
            )
            handleDateCalc(startVal, endVal)
          }
        }
        // 主表中的日期计算，在表单上通过v-model的表达式来监控值变更
        formVm.$watch(this.dateCalcExp.start, cb, { immediate: true })
        formVm.$watch(this.dateCalcExp.end, cb, { immediate: true })
      }
    }
    this.enterMorph()
  },
  beforeDestroy() {
    let that = this
    let watcher = that._watchers.find(m => m.expression == 'inputVal')
    if (watcher && watcher.cb) {
      // 单行文本销毁时，触发一次change事件，更新计算公式
      watcher.cb('0', that.inputVal, true)
    }
  },
  destroyed() {
    this.unwatchAry &&
      this.unwatchAry.forEach(unwatch => {
        unwatch.call()
      })
  },
  methods: {
    handleBlur(event) {
      this.enterMorph()
      this.$emit('blur', event)
    },
    handleFocus(event) {
      this.exitMorph()
      this.$emit('focus', event)
    },
    handleChange(val) {
      this.$emit('change', val)
    },
    handleInput(val) {
      this.$emit('input', val)
    },
    handleClear() {
      this.$emit('clear')
    },
    // 进入格式显示模式
    enterMorph() {
      // 只在text类型时格式化
      if (this.morphing || this.type != 'text') {
        return
      }
      // 优先处理设定了format方法的情况
      if (this.format) {
        const result = this.format(this.value)
        if (result && result.constructor == Promise) {
          result.then(resp => {
            this.morphing = true
            this.tempInputVal = resp
          })
        } else if (result != null && result != undefined) {
          this.morphing = true
          this.tempInputVal = result
        }
      }
      // 其次人民币大写
      else if (this.filtercurrency) {
        this.morphing = true
        this.tempInputVal = FormMath.convertCurrency(this.value)
      }
      // 最后千分位
      else if (this.filterthousandBit) {
        this.morphing = true
        this.tempInputVal = utils.thousandBit(this.value)
      }
    },
    // 退出格式化显示模式
    exitMorph() {
      this.morphing = false
      this.tempInputVal = null
    },
    initIdentity(_me, pInst) {
      //检查流水号
      if (this.configAttributes) {
        this.isEdit = !this.configAttributes.isInputEdit
        //判断是否绑定流水号
        if (this.configAttributes.bindIdentityAlias) {
          this.isEdit = false
          if (this.value) return
          var alias = this.configAttributes.bindIdentityAlias
          this.$requestConfig.getNextIdByAlias(alias).then(res => {
            if (res.state) {
              this.$emit('input', res.value)
              if (res.value) {
                var match = /(\{(.*)\}).*$/.exec(res.value)
                //判断流水号中是否表达式如{kjbt.csfjsc}
                if (match) {
                  this.$emit('input', res.value.replace(match[1], ''))

                  let paramDom = document.querySelector(
                    '[model-name="data.' + match[2] + '"]'
                  )
                  let _me = this
                  if (paramDom && paramDom.__vue__) {
                    paramDom.__vue__.$watch(
                      'value',
                      function(newVal, oldVal) {
                        if (
                          _me.modelExpression ==
                          paramDom.__vue__.modelExpression
                        ) {
                          this.$message.error(
                            '流水号生成规则字段不能绑定流水号显示字段'
                          )
                          return
                        }
                        if (newVal != oldVal) {
                          _me.$emit(
                            'input',
                            res.value.replace(match[1], newVal)
                          )
                        }
                      },
                      { immediate: true }
                    )
                  }
                }
              }
            } else {
              this.$message.error(res.message)
            }
          })
        }
        _me.$watch('inputVal', function() {
          pInst.$watch(
            'identityMap',
            function(newVal, oldVal) {
              if (newVal && newVal !== oldVal) {
                for (const key in newVal) {
                  if (_me.modelName == key) {
                    let item = newVal[key]
                    utils.setValueByPath(
                      pInst,
                      item.key,
                      item.value.replace(item.expression, _me.value)
                    )
                  }
                }
              }
            },
            { immediate: true }
          )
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

div[aria-invalid='true'] ::v-deep .el-textarea__inner,
div[aria-invalid='true'] ::v-deep .el-textarea__inner:focus {
  border-color: #f56c6c;
}
.inputs {
  ::v-deep {
    .el-input-number {
      width: 100%;
    }
  }
}
</style>

<template>
  <div class="inputs" ref="inputs" :class="{ 'has-unit': company && type === 'number' }">
    <div
      style="float: left"
      v-if="
        permission_sub != 'n' &&
        type == 'number' &&
        bindPreAndSufFix &&
        bindPreAndSufFix.preFix &&
        bindPreAndSufFix.preFix.length > 4
      "
    >
      <el-tooltip class="item" effect="dark" :content="bindPreAndSufFix.preFix" placement="top-start">
        <span>{{ bindPreAndSufFix.preFix.substring(0, 4) }}</span>
      </el-tooltip>
    </div>
    <span
      style="float: left"
      v-else-if="
        permission_sub != 'n' &&
        type == 'number' &&
        bindPreAndSufFix &&
        bindPreAndSufFix.preFix &&
        permission_sub != 'r'
      "
    >
      {{ bindPreAndSufFix.preFix }}
    </span>
    <ht-input
      :class="[type == 'number' && permission_sub == 'r' ? 'readonly_input' : 'ht_input']"
      :width="width"
      :style="style_width"
      size="small"
      :validate="inputValidate"
      :placeholder="newPlaceholder"
      clearable
      v-model="inputVal"
      :model-expression="modelExpression"
      :name="inputName"
      :ref="atter"
      :type="type"
      :show-password="configAttributes && configAttributes.isPassword"
      :math-exp="mathExp"
      :date-calc-exp="dateCalcExp"
      :min="min"
      :step="step"
      :step-strictly="stepStrictly"
      :precision="precision"
      :disabled="!isEdit"
      :permission="permission_sub"
      v-if="isShow && permission_sub != 'n'"
      @blur="numberBlur"
      @change="numberChange"
      :format="format"
      :readonly-format="readonlyFormat"
      :readonly="readonly"
    >
      <template v-if="bindPreAndSufFix && bindPreAndSufFix.preFix && permission_sub != 'r'" v-slot:prepend>
        <span>{{ bindPreAndSufFix.preFix }}</span>
      </template>
      <template
        v-if="((bindPreAndSufFix && bindPreAndSufFix.sufSix) || company) && permission_sub != 'r'"
        v-slot:append
      >
        <span v-if="company">{{ company }}</span>
        <span v-else>{{ bindPreAndSufFix.sufSix }}</span>
      </template>
    </ht-input>

    <div
      style="float: left"
      v-if="type == 'number' && bindPreAndSufFix && bindPreAndSufFix.sufSix && bindPreAndSufFix.sufSix.length > 4"
    >
      <el-tooltip class="item" effect="dark" :content="bindPreAndSufFix.sufSix" placement="top-start">
        <span>{{ bindPreAndSufFix.sufSix.substring(0, 4) }}</span>
      </el-tooltip>
    </div>
    <span v-else-if="type == 'number' && bindPreAndSufFix && bindPreAndSufFix.sufSix && permission_sub != 'r'">
      {{ bindPreAndSufFix.sufSix }}
    </span>
    <el-input v-if="!isShow" v-model="showViewe" @focus="numberFocus" size="small"></el-input>
    <ht-input
      v-if="filterthousandBit && (permission_sub == 'w' || permission_sub == 'b')"
      v-model="thousandBit"
      :disabled="true"
      size="small"
    >
    </ht-input>
    <div v-if="company && permission_sub != 'n'" :class="[type == 'number' && permission_sub == 'r' ? '' : 'unit']">
      {{ company }}
    </div>
  </div>
</template>
<script>
import utils from '@/core/utils.js'
import { handleFrontJSValidateString } from '@/core/validate.js'
import hotentUtils from '@/core/hotent-ui-util.js'
import FormMath from '@/core/math.js'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
import { Message } from 'element-ui'
import debounce from 'lodash/debounce'
import cloneDeep from 'lodash/cloneDeep'
import flowApi from '@/api/flow'
export default {
  name: 'eip-input',
  props: [
    'readonly',
    'validate',
    'value',
    'name',
    'modelExpression',
    'permission',
    'mathExp',
    'atter',
    'type',
    'dateCalcExp',
    'configAttributes',
    'placeholder',
    'precision',
    'stepStrictly',
    'min',
    'max',
    'filterthousandBit',
    'filtercurrency',
    'step',
    'bindPreAndSufFixjson',
    'company',
  ],
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission）
  data() {
    return {
      style_width: 'width:100%',
      width: '100%',
      unwatchAry: [],
      isEdit: true,
      showViewe: '',
      thousandBit: '0',
      format: '',
      isShow: true,
      subIndex: null,
      identityMap: {},
      newValidate: null,
      bindPreAndSufFix: null,
      numberPrefix: false,
      // FIXME: 由于hotent-ui在子表row_readOnly有bug，要临时隐藏
      rowReadOnly: false,
    }
  },
  computed: {
    newPlaceholder() {
      if (this.readonly) {
        return ''
      }
      return this.placeholder ? this.placeholder : '请输入内容'
    },
    inputVal: {
      get() {
        return this.value
      },
      set(val) {
        this.$emit('input', val)
      },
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
    inputValidate() {
      if (this.newValidate) {
        return this.newValidate
      }
      const validateStr = handleFrontJSValidateString(this.validate, this.subIndex)
      return this.type === 'number' && this.max && this.max > 0
        ? validateStr
          ? validateStr.indexOf('max_value') == -1
            ? `${validateStr}|max_value:${this.max}`
            : validateStr
          : { max_value: this.max }
        : validateStr
    },
  },
  async mounted() {
    const _me = this
    this.permission_sub = cloneDeep(this.permission)
    // const pInst = utils.getOnlineFormInstance(_me)
    this.checkIdentity()
    if (this.filtercurrency && !isNaN(this.inputVal) && this.inputVal) {
      this.format = FormMath.convertCurrency(this.inputVal)
    }
    if (this.filterthousandBit && !isNaN(this.inputVal) && this.inputVal) {
      this.format = this.format + '   ' + utils.thousandBit(this.inputVal)
    }
    if (this.bindPreAndSufFixjson) {
      this.bindPreAndSufFix = JSON.parse(this.bindPreAndSufFixjson)
    }
    this.numberPrefix = false
    if (
      (this.type == 'number' && this.bindPreAndSufFix && this.bindPreAndSufFix.preFix) ||
      (this.bindPreAndSufFix && this.bindPreAndSufFix.preFix)
    ) {
      this.numberPrefix = true
    }
    const { subScopeEl, index } = hotentUtils.getSubScopeElAndIndex(this.$el)
    this.subIndex = index
    if (
      subScopeEl &&
      (subScopeEl.getAttribute('row_readonly') == 'true' || subScopeEl.getAttribute('row_readonly') === true)
    ) {
      this.rowReadOnly = true
    }
  },
  methods: {
    readonlyFormat(val) {
      //暂无表达式 如有表达式使用  eval(val) 并且控件配置项要把表达式构建传递到eipInput
      if (this.bindPreAndSufFix) {
        if (!this.bindPreAndSufFix.preFix) {
          this.bindPreAndSufFix.preFix = ''
        }
        if (!this.bindPreAndSufFix.sufSix) {
          this.bindPreAndSufFix.sufSix = ''
        }
        if (this.value) {
          if (this.rowReadOnly) {
            return this.value
          }
          return this.bindPreAndSufFix.preFix + this.value + this.bindPreAndSufFix.sufSix
        }
      } else if (this.company) {
        return this.value + this.company
      }
    },
    numberBlur() {
      if (this.filtercurrency && !isNaN(this.inputVal) && this.inputVal) {
        this.isShow = false
        this.showViewe = FormMath.convertCurrency(this.inputVal)
      }
      if (this.filterthousandBit && !isNaN(this.inputVal) && this.inputVal) {
        this.thousandBit = utils.thousandBit(this.inputVal)
      }
    },
    numberFocus() {
      if (this.filtercurrency && !isNaN(this.inputVal) && this.inputVal) {
        this.isShow = true
        this.showViewe = ''
      }
      if (this.filterthousandBit && !isNaN(this.inputVal) && this.inputVal) {
        this.thousandBit = '0'
      }
    },
    convertCurrency: debounce(function () {
      if (this.filtercurrency && !isNaN(this.inputVal) && this.inputVal) {
        this.isShow = false
        this.showViewe = FormMath.convertCurrency(this.inputVal)
      }
    }, 1000),
    convertThousanBit: debounce(function () {
      if (this.filterthousandBit && !isNaN(this.inputVal) && this.inputVal) {
        this.thousandBit = utils.thousandBit(this.inputVal)
      }
    }, 1000),
    numberChange() {
      if (this.filtercurrency && !isNaN(this.inputVal) && this.inputVal) {
        this.convertCurrency()
      }
      if (this.filterthousandBit && !isNaN(this.inputVal) && this.inputVal) {
        this.convertThousanBit()
      }
    },
    //数据报表
    async checkIdentity() {
      //检查流水号
      if (this.configAttributes) {
        this.isEdit = !this.configAttributes.isInputEdit
        //TODO: 判断是否绑定流水号
        if (this.configAttributes.bindIdentityAlias) {
          this.isEdit = false
          if (this.value) return
          const alias = this.configAttributes.bindIdentityAlias
          // const res = await this.$store.dispatch('menu/getNextIdByAlias', alias)
          const res = await flowApi.getNextSeqNoByAlias(alias)
          if (res.status) {
            this.$emit('input', res.data)
            if (res.data) {
              /**
               * 1、{}获取动态表单的boData，如{tableName.fieldName}
               * 2、##获取动态表单context的变量,如 #test#
               */
              const matchBo = /(\{(.*)\}).*$/.exec(res.data)
              const matchContext = /(#(.*)#)/.exec(res.data)
              console.log('matchContext', matchContext)
              let resSeqNo = res.data
              // 初始化流水号值
              if (matchContext) {
                const instance = utils.getOnlineFormInstance(this).$parent
                let contextValue = instance[matchContext[2]]
                resSeqNo = res.data.replace(matchContext[1], contextValue)
              }
              //判断流水号中是否表达式如{kjbt.csfjsc}
              // TODO: 这里只支持一次{}获取，要写正则获取多组，多组一起修改监听
              if (matchBo) {
                resSeqNo = res.data.replace(matchBo[1], '')
                this.$emit('input', resSeqNo)
                let paramDom = document.querySelector('[model-name="data.' + matchBo[2] + '"]')
                let _me = this
                if (paramDom && paramDom.__vue__) {
                  paramDom.__vue__.$watch(
                    'value',
                    function (newVal, oldVal) {
                      if (_me.modelExpression == paramDom.__vue__.modelExpression) {
                        Message.error('流水号生成规则字段不能绑定流水号显示字段')
                        return
                      }
                      if (newVal != oldVal) {
                        _me.$emit('input', res.data.replace(matchBo[1], newVal))
                      }
                    },
                    { immediate: true }
                  )
                }
              }
            }
          } else {
            //Message.error(res.message);
          }
        }
      }
    },
  },
  beforeDestroy() {},
  destroyed() {},
  created() {
    if (
      this.bindPreAndSufFixjson &&
      this.bindPreAndSufFixjson != '{}' &&
      (JSON.parse(this.bindPreAndSufFixjson).preFix != '' || JSON.parse(this.bindPreAndSufFixjson).sufSix != '')
    ) {
      if (this.type == 'number') {
        this.style_width = 'width:57%'
      } else {
        this.style_width = 'width:100%'
      }
    }
    if (this.type == 'number' && this.permission_sub == 'r') {
      this.style_width = ''
    }
    this.$validator = this.$root.$validator
  },
  watch: {
    value(newValue, oldValue) {
      this.checkIdentity()
    },
  },
}
</script>
<style lang="scss" scoped>
div[aria-invalid='true'] ::v-deep .el-input__inner,
div[aria-invalid='true'] ::v-deep .el-input__inner:focus {
  border-color: #f56c6c;
}
.show-red-border {
  ::v-deep .el-input__inner {
    border-color: #f56c6c;
  }
}
.ht_input {
  float: left;
}
.readonly_input {
  float: none;
}
.has-unit {
  display: flex;
}

.ht_input ::v-deep .el-input input[readonly='readonly'] {
  border: 0;
}
</style>

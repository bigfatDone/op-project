<template>
  <div>
    <slot></slot>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import emitter from '../../../src/mixins/emitter.js'
const { Base64 } = require('js-base64')
export default {
  name: 'HtGlobalValidate',
  componentName: 'HtGlobalValidate',
  mixins: [emitter],
  props: {
    verificationJson: String,
    data: Object,
  },
  data() {
    return {
      verificationList: [],
    }
  },
  created() {
    let _this = this
    this.$on('global-validate', () => {
      _this.validate()
    })
  },
  mounted() {
    this.verificationList = JSON.parse(Base64.decode(this.verificationJson))
  },
  methods: {
    validate() {
      let result = true
      if (this.verificationList && this.verificationList.length > 0) {
        let pInst = utils.getOnlineFormInstance(this)
        let _this = this
        let messages = []
        this.verificationList.forEach(item => {
          _this.execFun(pInst, item, messages)
        })
        if (messages.length > 0) {
          result = false
          this.$notify.error({
            title: this.$t('ht.common.warmTips'),
            dangerouslyUseHTMLString: true,
            message: messages.join('<br/>'),
          })
        }
      }
      this.dispatch('HtOnlineForm', 'global-validate-result', [result])
    },
    execFun(pInst, item, messages) {
      let formulasDiyJs = item.formulasDiyJs
      if (formulasDiyJs.indexOf('return') === -1) {
        formulasDiyJs = 'return ' + formulasDiyJs
      }
      let Fn = Function('data', '_me', formulasDiyJs) //一个变量指向Function，防止有些前端编译工具报错
      let result = Fn(pInst.data, pInst)
      if (!result) {
        messages.push(item.tips)
      }
    },
  },
}
</script>
<style lang="scss" scoped></style>

<template>
  <div class="inputs">
    <div>
      <el-input placeholder="请选择" v-model="value" :disabled="true">
        <el-button slot="append" @click="showDialog">{{ selectors.length > 0 ? '修改' : '选择' }}门店</el-button>
      </el-input>
    </div>
    <input type="hidden" v-model="value" v-validate="inputValidate" :name="inputName" />
    <!-- 弹出层 -->
    <van-popup
      v-model="dialogVisible"
      position="bottom"
      :style="{ height: '80%' }"
      closeable
      :close="handleDialogCancel"
    >
      <SelectShopList
        ref="selector"
        :isDialog="true"
        v-model="selectors"
        :isInvented="isInvented"
        :single="single"
        :listFunc="listFunc"
        @onConfirm="handleDialogSure"
      >
      </SelectShopList>
    </van-popup>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import { setTimeout } from 'timers'
import SelectShopList from './Selector.vue'
import { Popup, Field } from 'vant'
import sub_pio_mixin from '@/mixins/sub-permission-mixin.js'
export default {
  name: 'eip-shop-selector-mobile',
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: {
      type: String,
      default: '请输入内容',
    },
    permission: {
      type: String,
      default: 'w',
      validator: function (value) {
        return ['b', 'w', 'r', 'n'].indexOf(value) !== -1
      },
    },

    isDialog: {
      type: Boolean,
      default: false,
    },
    config: Object,
    isInvented: {
      type: Boolean,
      default: false,
    },
    labelName: {
      type: String,
      default: '门店名称',
    },
    single: {
      type: Boolean,
      default: true,
    },
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
  mixins: [sub_pio_mixin], //混入方式引入表单组件中公共属性，处理子表、孙表行内联动（切面修改permission_sub）
  components: { SelectShopList, [Popup.name]: Popup, [Field.name]: Field },
  data() {
    return {
      inputSuffixHeight: 32,
      defaultExpandedKeys: ['-1'],
      selectors: [],
      dialogVisible: false,
      currentDemension: null,
      activeName: 'org',
      showSelectShop: false,
    }
  },
  computed: {
    inputWriteable: function () {
      return utils.getWriteable(this.permission_sub)
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission_sub, this.validate, this)
    },
    tips: function () {
      if (this.inputWriteable) {
        return this.value ? '点击可修改' : '点击可选择门店'
      } else {
        return ''
      }
    },
    inputName: function () {
      return utils.getName() + '-' + this.labelName
    },
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function (newVal) {
      let ary = [],
        idAry = [],
        shopIdAry = [],
        shopNameAry = [],
        shopAddrAry = [],
        realShopAddrAry = [],
        shopNoAry = []
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.shopName)
          if (m.hasOwnProperty('shopId')) {
            shopIdAry.push(m.shopId)
          }
          if (m.hasOwnProperty('shopNo')) {
            shopNoAry.push(m.shopNo)
          }
          if (m.hasOwnProperty('id')) {
            idAry.push(m.id)
          }
          if (m.hasOwnProperty('shopName')) {
            shopNameAry.push(m.shopName)
          }
          if (m.hasOwnProperty('shopLocationAddress') || m.hasOwnProperty('shopAddr')) {
            shopAddrAry.push(m.shopLocationAddress || m.shopAddr)
          }
          if (m.hasOwnProperty('realShopAddress') || m.hasOwnProperty('realShopAddr')) {
            realShopAddrAry.push(m.realShopAddress || m.realShopAddr)
          }
        })
      }
      if (this.config) {
        // 配置了shopId的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('shopId')) {
          utils.setValueByConfigKey(this, this.config, 'shopId', shopIdAry.join(','))
        }
        if (this.config.hasOwnProperty('shopNo')) {
          utils.setValueByConfigKey(this, this.config, 'shopNo', shopNoAry.join(','))
        }
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', idAry.join(','))
        }
        // 配置了shopName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('shopName')) {
          utils.setValueByConfigKey(this, this.config, 'shopName', shopNameAry.join(','))
        }
        // 配置了shopAddr的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('shopAddr')) {
          utils.setValueByConfigKey(this, this.config, 'shopAddr', shopAddrAry.join(','))
        }
        // 配置了realShopAddr的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('realShopAddr')) {
          utils.setValueByConfigKey(this, this.config, 'realShopAddr', realShopAddrAry.join(','))
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.$emit('valueChange', ary.join(','))
        this.calacInputSuffixHeight()
        if (this.$refs.inputEl) {
          this.$refs.inputEl.focus()
          this.$refs.inputEl.blur()
        }
      }, 10)
    },
    value: function () {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit()
    },
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit()
  },
  created() {
    this.$validator = this.$root.$validator
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit() {
      let tmpAry = []
      if (this.value && this.value.constructor == String) {
        let shopIdAry = [],
          shopNoAry = [],
          shopAddrAry = [],
          realShopAddrAry = [],
          shopNameAry = [],
          idAry = []
        if (this.config) {
          // 配置了shopId绑定关系，则获取id的值
          if (this.config.hasOwnProperty('shopId')) {
            let shopIdVal = utils.getValueByConfigKey(this, this.config, 'shopId')
            if (shopIdVal) {
              shopIdAry = shopIdVal.split(',').trim()
            }
          }
          // 配置了 id 绑定关系，则获取id的值
          if (this.config.hasOwnProperty('id')) {
            let idVal = utils.getValueByConfigKey(this, this.config, 'id')
            if (idVal) {
              idAry = idVal.split(',').trim()
            }
          }
          // 配置了 shopNo 绑定关系，则获取shopNo的值
          if (this.config.hasOwnProperty('shopNo')) {
            let shopNoVal = utils.getValueByConfigKey(this, this.config, 'shopNo')
            if (shopNoVal) {
              shopNoAry = shopNoVal.split(',').trim()
            }
          }
          // 配置了shopName绑定关系，则获取name的值
          if (this.config.hasOwnProperty('shopName')) {
            let nameVal = utils.getValueByConfigKey(this, this.config, 'shopName')
            if (nameVal) {
              shopNameAry = nameVal.split(',').trim()
            }
          }

          // 配置了 shopAddr 绑定关系，则获取 shopAddr 的值
          if (this.config.hasOwnProperty('shopAddr')) {
            let shopAddrVal = utils.getValueByConfigKey(this, this.config, 'shopAddr')
            if (shopAddrVal) {
              shopAddrAry = shopAddrVal.split(',').trim()
            }
          }

          // 配置了 realShopAddr 绑定关系，则获取 realShopAddr 的值
          if (this.config.hasOwnProperty('realShopAddr')) {
            let realShopAddrVal = utils.getValueByConfigKey(this, this.config, 'realShopAddr')
            if (realShopAddrVal) {
              realShopAddrAry = realShopAddrVal.split(',').trim()
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(',').trim()
        valAry.forEach((m, index) => {
          let item = { shopName: m }
          if (shopIdAry.length > index) {
            item['shopId'] = shopIdAry[index]
          }
          if (idAry.length > index) {
            item['id'] = idAry[index]
          }
          if (shopAddrAry.length > index) {
            item['shopAddr'] = shopAddrAry[index]
          }
          if (realShopAddrAry.length > index) {
            item['realShopAddr'] = realShopAddrAry[index]
          }
          if (shopNameAry.length > index) {
            item['shopName'] = shopNameAry[index]
          }
          if (shopNoAry.length > index) {
            item['shopNo'] = shopNoAry[index]
          }
          // 兼容店面选择器需要id进行回显
          tmpAry.push(item)
        })
      }
      // // 对数组做深度对比，如果值不完全相等，则进行赋值操作
      if (!utils.arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry
      }
    },
    showDialog() {
      if (!this.inputWriteable) {
        return
      }
      let this_ = this
      this.dialogVisible = true
      setTimeout(() => {
        this_.$refs.selector.onShow()
      })
    },
    handleClose(done) {
      //this.$refs.selector.onHide()
      done && done()
    },
    handleDialogSure() {
      this.dialogVisible = false
      this.$emit('onConfirm', this.selectors)
    },
    handleDialogCancel() {
      this.dialogVisible = false
    },
    handleRemove(item) {
      this.selectors.remove(item)
      this.valueInit()
      this.$emit('onRemove')
    },
    clear() {
      this.selectors = []
    },
    // 更新当前输入框的高度来适配已选数据的高度
    calacInputSuffixHeight() {
      if (!this.$refs.tagSpans) return
      if (this.$refs.tagSpans.offsetHeight) {
        this.inputSuffixHeight = this.$refs.tagSpans.offsetHeight + 5
      } else {
        this.inputSuffixHeight = 30
      }
    },
    toSelectShop() {
      this.isDialog = true
    },
  },
}
</script>
<style lang="scss" scoped>
.inputs {
  display: block;
}
.el-input__suffix-inner {
  padding-left: 6px;
  border-left: 1px solid #dcdfe6;
  color: red;
}
.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

::v-deep .el-dialog__header {
  background: #f8f8f8;
  padding: 10px 20px;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}

::v-deep .el-dialog__title {
  font-size: 15px;
  color: #333;
}

::v-deep .el-dialog__headerbtn {
  top: 14px;
}

::v-deep .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 10px;
}

::v-deep .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

::v-deep .el-scrollbar__wrap {
  overflow-x: hidden;
}

::v-deep .el-collapse-item__wrap {
  height: calc(100% -500px);
}

.enable {
  background-color: #efefef;
}
::v-deep .el-dialog__body {
  padding-top: 0;
}
::v-deep .el-input.is-disabled .el-input__inner {
  background-color: unset;
  color: #606266;
}
</style>

<template>
  <div class="inputs">
    <div style="width: 100%; min-width: 180px" class="el-select" @click="showDialog" v-if="!isDialog">
      <div
        v-if="inputWriteable"
        ref="tagSpans"
        style="width: calc(100% - 25px)"
        :class="{
          'el-select__tags_readonly': !inputWriteable,
          'el-select__tags': inputWriteable,
        }"
      >
        <span>
          <span class="el-tag el-tag--info el-tag--small" @click.stop v-for="(item, index) in selectors" :key="index">
            <span class="el-select__tags-text">{{ item.shopName }}</span>
            <i class="el-tag__close el-icon-close" @click="handleRemove(item)"></i>
          </span>
        </span>
      </div>
      <div v-if="inputWriteable" class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="value"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="placeholder"
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <i
              class="el-input__icon icon-department"
              :style="{
                fontSize: '17px',
                lineHeight: inputSuffixHeight + 'px',
              }"
            ></i>
          </span>
        </span>
      </div>
      <div v-else>{{ value }}</div>
    </div>
    <ht-field-tail :fieldName="inputName" :inputValue="value" v-if="!isDialog" />
    <el-dialog
      title="选择门店"
      :visible.sync="dialogVisible"
      width="1340px"
      top="5vh"
      class="shop-selector"
      :close-on-click-modal="false"
      append-to-body
    >
      <op-selector
        ref="selector"
        :single="single"
        :listFunc="listFunc"
        v-model="selectors"
        @cancal="dialogVisible = false"
        @confirm="handleDialogSure"
      />
    </el-dialog>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import { setTimeout } from 'timers'
import OpSelector from './Selector.vue'

export default {
  components: { OpSelector },
  name: 'eip-shop-selector-pc',
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    labelName: String,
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
    single: {
      type: Boolean,
      default: true,
    },
    isDialog: {
      type: Boolean,
      default: false,
    },
    config: Object,
    data: {
      type: Array,
      default: () => {
        return []
      },
    },
    listFunc: {
      type: [Function, null],
      default: null,
    },
  },
  data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      selectors: [],
      dialogVisible: false,
    }
  },
  computed: {
    inputWriteable: function () {
      return utils.getWriteable(this.permission)
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission, this.validate, this)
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
    value: function (newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit()
    },
    // defaultDemension: function(newVal, oldVal) {
    //   if (newVal && newVal != oldVal) {
    //     this.currentDemension = newVal;
    //     this.changeDemension();
    //   }
    // }
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit()
  },
  created() {
    this.inputName = this.name ? this.name : utils.getName()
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
      this.dialogVisible = true
      let this_ = this
      setTimeout(() => {
        this_.$refs.selector.onShow()
      })
    },
    handleDialogSure() {
      this.dialogVisible = false
      this.$emit('onConfirm', this.selectors)
    },
    handleRemove(item) {
      this.selectors.remove(item)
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
    load(param, cb) {
      this.$emit('load', param, cb)
    },
  },
}
</script>
<style lang="stylus" scoped>
.inputs {
  display: block;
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
  background: #F8F8F8;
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
</style>

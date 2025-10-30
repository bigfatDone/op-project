<template>
  <div class="inputs">
    <div style="width: 100%; min-width: 180px" class="el-select" @click="showDialog">
      <div ref="tagSpans" :style="getTagStyle" class="el-select__tags" :class="{ enable: !inputWriteable }">
        <span>
          <template v-for="(item, index) in selectors">
            <span class="el-tag el-tag--info el-tag--small" :key="index">
              <span class="el-select__tags-text">{{ item.regionStrName }}</span>
            </span>
          </template>
        </span>
      </div>
      <div class="el-input el-input--suffix">
        <input
          ref="inputEl"
          type="text"
          readonly="readonly"
          v-validate="inputValidate"
          v-model="value"
          :name="inputName"
          autocomplete="off"
          class="el-input__inner"
          :class="{ enable: !inputWriteable }"
          :placeholder="placeholder"
          :style="{
            height: inputSuffixHeight + 'px',
          }"
        />
        <span class="el-input__suffix" v-if="inputWriteable">
          <span
            class="el-input__suffix-inner"
            :style="{
              fontSize: '14px',
              lineHeight: inputSuffixHeight + 'px',
            }"
          >
            {{ tips }}
          </span>
        </span>
      </div>
    </div>
    <ht-field-tail :fieldName="inputName" :inputValue="value" />
    <el-dialog
      title="请选择经营区域"
      :visible.sync="dialogVisible"
      top="3vh"
      :width="dialogWidth"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-row>
        <table-selector
          ref="selector"
          @load="load"
          :data="data"
          :pagination="pagination"
          :table-columns="tableColumns"
          :select-label="selectLabel"
          :params="params"
          :single="single"
          :class="{ 'no-move-btn': single }"
          v-model="selectors"
        />
      </el-row>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure">确 定</el-button>
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import TableSelector from './TableSelector.vue'
import baseUrlInst from '@/request/baseURL'
import { isPCWidth } from '@/helper/env'
import { get } from 'jquery'

export default {
  name: 'EipOrgAreaSelector',
  components: { TableSelector },
  props: {
    validate: [String, Object],
    value: [String, Array],
    single: Boolean,
    name: String,
    placeholder: {
      type: String,
      default: '请选择',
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
    roleTreeSupportFilter: {
      type: Boolean,
      default: false,
    },
    config: Object,
    ganged: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Array,
      default: () => {
        return []
      },
    },
    tableColumns: {
      type: Array,
      default: () => {
        return []
      },
    },
    pagination: {
      type: Object,
      default: () => {
        return {
          page: 1,
          pageSize: 20,
          total: 0,
        }
      },
    },
    selectLabel: {
      type: String,
      default: 'name',
    },
  },
  data() {
    return {
      inputName: null,
      inputSuffixHeight: 30,
      defaultExpandedKeys: ['-1'],
      selectors: [],
      dialogVisible: false,
      currentDemension: null,
      params: {},
    }
  },
  computed: {
    inputWriteable: function () {
      return utils.getWriteable(this.permission)
    },
    inputValidate: function () {
      return utils.addRequiredOrNot(this.permission, this.validate, this)
    },
    tips: function () {
      if (this.inputWriteable) {
        return this.value.length ? '点击可修改' : '点击可选择'
      } else {
        return ''
      }
    },
    dialogWidth: function () {
      return isPCWidth ? '100%' : '1340px'
    },
    getTagStyle: function () {
      return this.inputWriteable ? 'width: calc(100% - 86px)' : 'width: 100%'
    },
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function (newVal) {
      if (this.config) {
        // 配置了 id 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', newVal && newVal[0].id)
        }
        // 配置了 name 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('name')) {
          utils.setValueByConfigKey(this, this.config, 'name', newVal && newVal[0].name)
        }
        // 配置了 marketRankName 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('marketRankName')) {
          utils.setValueByConfigKey(this, this.config, 'marketRankName', newVal && newVal[0].marketRankName)
        }
        // 配置了 code 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('code')) {
          utils.setValueByConfigKey(this, this.config, 'code', newVal && newVal[0].code)
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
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
      let tmpAry = [],
        valAry = [],
        ary = [],
        idAry = [],
        codeAry = [],
        nameAry = [],
        marketRankNameAry = []
      if (this.config) {
        // 配置了 id 绑定关系，则获取 id 的值
        if (this.config.hasOwnProperty('id')) {
          let id = utils.getValueByConfigKey(this, this.config, 'id')
          if (id) {
            idAry = id.split(',').trim()
          }
        }
        // 配置了 code 绑定关系，则获取 code 的值
        if (this.config.hasOwnProperty('code')) {
          let code = utils.getValueByConfigKey(this, this.config, 'code')
          if (code) {
            codeAry = code.split(',').trim()
          }
        }
        // 配置了 name 绑定关系，则获取 name 的值
        if (this.config.hasOwnProperty('name')) {
          let name = utils.getValueByConfigKey(this, this.config, 'name')
          if (name) {
            nameAry = name.split(',').trim()
          }
        }
        // 配置了 marketRankName 绑定关系，则获取 marketRankName 的值
        if (this.config.hasOwnProperty('marketRankName')) {
          let marketRankName = utils.getValueByConfigKey(this, this.config, 'marketRankName')
          if (marketRankName) {
            marketRankNameAry = marketRankName.split(',').trim()
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        if (this.value) {
          valAry = this.value.split(',').trim()
        }
        valAry.forEach((m, index) => {
          let item = { regionStrName: m }
          if (idAry.length > index) {
            item['id'] = idAry[index]
          }
          if (codeAry.length > index) {
            item['code'] = codeAry[index]
          }
          if (nameAry.length > index) {
            item['name'] = nameAry[index]
          }
          if (marketRankNameAry.length > index) {
            item['marketRankName'] = marketRankNameAry[index]
          }
          tmpAry.push(item)
        })
      }
      // 对数组做深度对比，如果值不完全相等，则进行赋值操作
      if (!utils.arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry
      }
    },
    load(param, cb) {
      this.$emit('load', param, cb)
    },
    showDialog() {
      if (!this.inputWriteable) {
        return
      }
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.selector.onShow({ initSelectors: this.selectors, isEdit: this.inputWriteable })
      }, 200)
    },
    handleClose(done) {
      this.$refs.selector.onHide()
      done && done()
    },
    handleDialogSure() {
      this.dialogVisible = false
      console.log(this.selectors)
      this.$refs.selector.onHide(true)
      let names = this.selectors.map(i => i.regionStrName)
      this.$emit('onConfirm', names.join(','))
    },
    handleDialogCancel() {
      this.dialogVisible = false
    },
    handleRemove(item, index) {
      // setTimeout(() => {
      this.selectors.splice(index, 1)
      const data = console.log(`%c${index}`, 'color:red;', this.selectors)
      // this.valueInit();
      this.$emit('onRemove', this.selectors)
      // }, 200);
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
  },
}
</script>
<style lang="scss" scoped>
@import '@/assets/css/element-variables.scss';
.inputs {
  display: block;
}
.more {
  color: #666;
  font-size: 12px;
  margin-left: 8px;
}
.el-input__suffix-inner {
  padding: 6px 9px;
  border-left: 1px solid #dcdfe6;
  color: $--color-primary;
  background: #fff;
  cursor: pointer;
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
  height: calc(100% - 500px);
}

.enable {
  background-color: #efefef;
}
::v-deep .el-dialog__body {
  padding-top: 0;
}
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(1),
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(2) {
  display: none;
}
.view {
  display: flex;
  justify-content: left;
  .content {
    margin-right: 10px;
  }
  p {
    margin: 0;
  }
}
</style>

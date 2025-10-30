<template>
  <div class="inputs">
    <div style="width: 100%; min-width: 180px" class="el-select" @click="showDialog" v-if="!isDialog">
      <div ref="tagSpans" style="width: calc(100% - 86px)" class="el-select__tags" :class="{ enable: !inputWriteable }">
        <span>
          <template v-for="(item, index) in selectors">
            <span class="el-tag el-tag--info el-tag--small" :key="index">
              <span class="el-select__tags-text">{{ item.id }}</span>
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
        <span class="el-input__suffix">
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
    <ht-field-tail :fieldName="inputName" :inputValue="value" v-if="!isDialog" />
    <el-dialog
      :title="`${inputWriteable ? '选择' : '查看'}特批申请流程`"
      :visible.sync="dialogVisible"
      top="3vh"
      width="1340px"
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
        <el-button type="primary" size="small" @click="handleDialogSure" v-if="this.inputWriteable">确 定</el-button>
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import TableSelector from './TableSelector.vue'
import baseUrlInst from '@/request/baseURL'

export default {
  name: 'SpecialApprovalOrderSelector',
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
      default: 'id',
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
      activeName: 'org',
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
        return '点击可查看'
      }
    },
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function (newVal) {
      let ary = [],
        idAry = []
      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.instSubject)
          if (m.hasOwnProperty('id')) {
            idAry.push(m.id)
          }
        })
      }
      if (this.config) {
        // 配置了 id 的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', idAry.join(','))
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
      let tmpAry = []
      if (this.value.length) {
        let ary = [],
          idAry = []
        if (this.config) {
          // 配置了 id 绑定关系，则获取 id 的值
          if (this.config.hasOwnProperty('id')) {
            let id = utils.getValueByConfigKey(this, this.config, 'id')
            if (id) {
              idAry = id.split(',').trim()
            }
          }
        }
        // 将name、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(',').trim()
        valAry.forEach((m, index) => {
          let item = { id: m }
          if (idAry.length > index) {
            item['id'] = idAry[index]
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
      let ids = this.selectors.map(i => i.id)
      this.$emit('onConfirm', ids.join(','))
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
    }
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

<template>
  <div class="inputs">
    <div
      style="width: 100%; min-width:180px;"
      class="el-select"
      @click="showDialog"
    >
      <div
        ref="tagSpans"
        style="width: calc(100% - 25px);"
        :class="{
          'el-select__tags_readonly': !inputWriteable,
          'el-select__tags': inputWriteable,
        }"
      >
        <span>
          <span
            class="el-tag el-tag--info el-tag--small"
            @click.stop
            v-for="(item, index) in selectors"
            :key="index"
          >
            <span class="el-select__tags-text">{{ item.fullname }}</span>
            <i
              v-if="inputWriteable"
              class="el-tag__close el-icon-close"
              @click="handleRemove(item)"
            ></i>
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
          :style="{
            height: inputSuffixHeight + 'px',
            lineHeight: inputSuffixHeight + 'px',
          }"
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
    </div>
    <ht-field-tail
      :writeable.sync="writeable"
      :fieldName="inputName"
      :inputValue="value"
    />
    <el-dialog
      title="选择用户"
      :visible.sync="dialogVisible"
      class="dialog-selector__wrapper"
      top="8vh"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
    >
      <el-container>
        <el-aside :width="el_aside_w" class="left-aside">
          <el-card class="box-card org-find-card" shadow="never">
            <div slot="header" class="clearfix">
              <span>按组织查找</span>
            </div>
            <ht-select
              size="small"
              @change="changeDemension"
              v-model="currentDemension"
              :options="demensions"
              :props="{ key: 'id', value: 'demName' }"
              :remote-method="loadDemensions"
            />
            <ht-tree
              lazy
              :load="loadOrgTree"
              :data="orgs"
              :default-expand-all="false"
              :highlight-current="true"
              :props="{ children: 'children', label: 'name', isLeaf: 'leaf' }"
              :node-key="nodeKey"
              :default-expanded-keys="defaultExpandedKeys"
              ref="tree"
              class="org-tree"
              @node-click="handleNodeClick"
              accordion
            />
          </el-card>
        </el-aside>
        <el-container>
          <el-main>
            <selector
              ref="selector"
              @load="load"
              :data="data"
              :pagination="pagination"
              :table-columns="tableColumns"
              :select-label="selectLabel"
              :quick-search-props="quickSearchProps"
              :single="single"
              :search-placeholder="searchPlaceholder"
              :primary-field="primaryField"
              @select="select"
              @row-click="rowClick"
              v-model="selectors"
            />
          </el-main>
        </el-container>
      </el-container>

      <div slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure"
          >确 定</el-button
        >
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import utils from '../utils.js'
import HtFieldTail from '../components/HtFieldTail.vue'
import Selector from '../components/common/Selector.vue'
import { setTimeout } from 'timers'

export default {
  name: 'ht-user-selector',
  props: {
    searchPlaceholder: {
      type: String,
      default: '用户名称、账号',
    },
    demensions: {
      type: Array,
      default: () => {
        return []
      },
    },
    orgs: {
      type: Array,
      default: () => {
        return []
      },
    },
    loadOrgTree: {
      type: Function,
    },
    roles: {
      type: Array,
      default: () => {
        return []
      },
    },
    loadRoleTree: {
      type: Function,
    },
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
      validator: function(value) {
        return ['b', 'w', 'r', 'n'].indexOf(value) !== -1
      },
    },
    single: {
      type: Boolean,
      default: false,
    },
    roleTreeSupportFilter: {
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
          pageSize: 50,
          total: 0,
        }
      },
    },
    selectLabel: {
      type: String,
      default: 'fullname',
    },
    defaultDemension: {
      type: [String, Number],
      default: '',
    },
    quickSearchProps: {
      type: String,
      required: true,
    },
    nodeKey: {
      type: String,
      default: 'id',
    },
    defaultExpandedKeys: {
      type: Array,
      default() {
        return []
      },
    },
    appendToBody: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    HtFieldTail,
    Selector,
  },
  data() {
    return {
      el_aside_w: '210px',
      inputName: null,
      writeable: true,
      inputSuffixHeight: 30,
      selectors: [],
      dialogVisible: false,
      currentDemension: null,
      activeName: 'org',
      primaryField: this.selectLabel,
    }
  },
  computed: {
    inputWriteable: function() {
      return this.writeable
        ? utils.getWriteable(this.permission)
        : this.writeable
    },
    inputValidate: function() {
      return utils.addRequiredOrNot(this.permission, this.validate, this)
    },
  },
  watch: {
    // 当所选择的数据发生变化时，同步到v-model中
    selectors: function(newVal) {
      let ary = [],
        idAry = [],
        fullnameAry = [],
        mobileAry = [],
        emailAry = [],
        postNameAry = [],
        orgNameAry = [],
        accountAry = []

      if (newVal && newVal.constructor === Array && newVal.length > 0) {
        newVal.forEach(m => {
          ary.push(m.fullname)
          if (m.hasOwnProperty('id')) {
            idAry.push(m.id)
          }
          if (m.hasOwnProperty('fullname')) {
            fullnameAry.push(m.fullname)
          }
          if (m.hasOwnProperty('account')) {
            accountAry.push(m.account)
          }
          if (m.hasOwnProperty('mobile')) {
            mobileAry.push(m.mobile)
          }
          if (m.hasOwnProperty('email')) {
            emailAry.push(m.email)
          }
          if (m.hasOwnProperty('postName')) {
            postNameAry.push(m.postName)
          }
          if (m.hasOwnProperty('orgName')) {
            orgNameAry.push(m.orgName)
          }
        })
      }
      if (this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', idAry.join(','))
          this.primaryField = 'id'
        }
        // 配置了fullname的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('fullname')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'fullname',
            fullnameAry.join(',')
          )
        }
        // 配置了account的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('account')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'account',
            accountAry.join(',')
          )
          this.primaryField = this.primaryField == 'id' ? 'id' : 'account'
        }
        // 配置了mobile的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('mobile')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'mobile',
            mobileAry.join(',')
          )
        }
        // 配置了email的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('email')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'email',
            emailAry.join(',')
          )
        }

        // 配置了post绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('postName')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'postName',
            postNameAry.join(',')
          )
        }

        // 配置了org绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('orgName')) {
          utils.setValueByConfigKey(
            this,
            this.config,
            'orgName',
            orgNameAry.join(',')
          )
        }
      }
      // 通过valueChange事件发布值变更消息
      setTimeout(() => {
        this.$emit('valueChange', ary.join(','), newVal)
        this.calacInputSuffixHeight()
        if (this.$refs.inputEl) {
          this.$refs.inputEl.focus()
          this.$refs.inputEl.blur()
        }
      }, 10)
    },
    value: function(newVal) {
      // 父级传递进来的value发生变更时，需要同步到当前所选数据中
      this.valueInit()
    },
    defaultDemension: function(newVal, oldVal) {
      if (newVal && newVal != oldVal) {
        this.currentDemension = newVal
        this.changeDemension()
      }
    },
  },
  mounted() {
    // 组件第一次挂载时，同步value到当前所选数据中
    this.valueInit()
  },
  created() {
    this.inputName = this.name ? this.name : utils.getName()
    this.$validator = this.$root.$validator
    if (this.$smallScreenDialog) {
      this.el_aside_w = '180px'
    }
  },
  methods: {
    // 同步value到当前所选数据中
    valueInit() {
      let tmpAry = []
      if (this.value) {
        let idAry = [],
          accountAry = [],
          fullnameAry = [],
          mobileAry = [],
          postNameAry = [],
          orgNameAry = [],
          emailAry = []
        if (this.config) {
          // 配置了id绑定关系，则获取id的值
          if (this.config.hasOwnProperty('id')) {
            const instance = this.config.userData ? this.config : this
            let idVal = utils.getValueByConfigKey(instance, this.config, 'id')
            if (idVal) {
              idAry = idVal.split(',').trim()
            }
          }
          // 配置了fullname绑定关系，则获取fullname的值
          if (this.config.hasOwnProperty('fullname')) {
            let fullnameVal = utils.getValueByConfigKey(
              this,
              this.config,
              'fullname'
            )
            if (fullnameVal) {
              fullnameAry = fullnameVal.split(',').trim()
            }
          }

          // 配置了account绑定关系，则获取account的值
          if (this.config.hasOwnProperty('account')) {
            let accountVal = utils.getValueByConfigKey(
              this,
              this.config,
              'account'
            )
            if (accountVal) {
              accountAry = accountVal.split(',').trim()
            }
          }

          // 配置了mobile绑定关系，则获取mobile的值
          if (this.config.hasOwnProperty('mobile')) {
            let mobileVal = utils.getValueByConfigKey(
              this,
              this.config,
              'mobile'
            )
            if (mobileVal) {
              mobileAry = mobileVal.split(',').trim()
            }
          }

          // 配置了post绑定关系，则获取post的值
          if (this.config.hasOwnProperty('postName')) {
            let postVal = utils.getValueByConfigKey(
              this,
              this.config,
              'postName'
            )
            if (postVal) {
              postNameAry = postVal.split(',').trim()
            }
          }

          // 配置了org绑定关系，则获取org的值
          if (this.config.hasOwnProperty('orgName')) {
            let orgVal = utils.getValueByConfigKey(this, this.config, 'orgName')
            if (orgVal) {
              orgNameAry = orgVal.split(',').trim()
            }
          }

          // 配置了email绑定关系，则获取email的值
          if (this.config.hasOwnProperty('email')) {
            let emailVal = utils.getValueByConfigKey(this, this.config, 'email')
            if (emailVal) {
              emailAry = emailVal.split(',').trim()
            }
          }
        }
        // 将fullname、id、code从逗号分割的字符串解析为json对象格式的数组
        let valAry = this.value.split(',').trim()
        valAry.forEach((m, index) => {
          let item = { fullname: m }
          if (idAry.length > index) {
            item['id'] = idAry[index]
          }
          if (accountAry.length > index) {
            item['account'] = accountAry[index]
          }
          if (fullnameAry.length > index) {
            item['fullname'] = fullnameAry[index]
          }
          if (mobileAry.length > index) {
            item['mobile'] = mobileAry[index]
          }
          if (emailAry.length > index) {
            item['email'] = emailAry[index]
          }
          if (postNameAry.length > index) {
            item['postName'] = postNameAry[index]
          }
          if (orgNameAry.length > index) {
            item['orgName'] = orgNameAry[index]
          }
          tmpAry.push(item)
        })
      }
      // 对数组做深度对比，如果值不完全相等，则进行赋值操作
      if (!utils.arrayEquals(tmpAry, this.selectors)) {
        this.selectors = tmpAry
      }
    },
    showDialog() {
      if (!this.inputWriteable) {
        return
      }
      this.loadDemensions()
      this.dialogVisible = true
      setTimeout(() => {
        this.$refs.selector.onShow()
      })
    },
    handleClose(done) {
      this.$refs.selector.onHide()
      done && done()
    },
    handleDialogSure() {
      this.$emit('select-data', this.$refs.selector.getSelectedData())
      this.dialogVisible = false
      this.$refs.selector.onHide(true)
    },
    handleDialogCancel() {
      this.dialogVisible = false
      this.$refs.selector.onHide()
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
    changeDemension() {
      this.$emit('changeDemension', this.currentDemension)
    },
    handleNodeClick(data) {
      this.$emit('loadOrgUser', data)
    },
    handleRoleNodeClick(data) {
      this.$emit('loadRoleUser', data)
    },
    loadDemensions() {
      this.$emit('loadDemensions')
    },
    select(selection, row) {
      this.$emit('select', selection, row)
    },
    rowClick(row, column, event) {
      this.$emit('row-click', row, column, event)
    },
  },
}
</script>
<style lang="scss" scoped>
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

div.org-find-card ::v-deep .el-card__body {
  padding: 10px;
  max-height: 520px;
  overflow: auto;
}
</style>

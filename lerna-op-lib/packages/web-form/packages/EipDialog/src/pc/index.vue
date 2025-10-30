<template>
  <div class="inputs">
    <div
      v-if="inputWriteable"
      style="width: 100%"
      class="el-select"
      @click="showDialog"
      v-dynamic-options="{ cache: true }"
    >
      <div
        v-if="inputVal && !hideInput"
        class="el-select__tags"
        ref="tagSpans"
        :style="{ width: 'calc(100% - ' + inputSuffixWidth + 'px)' }"
      >
        <span>
          <span class="el-tag el-tag--info el-tag--small" @click.stop>
            <span class="el-select__tags-text">{{ inputVal }}</span>
            <i class="el-tag__close el-icon-close" @click="removeSelect()"></i>
          </span>
        </span>
      </div>
      <el-button type="primary" size="mini" v-if="hideInput" style="border-radius: 3px">
        <i
          :class="this.custdialog.icon ? 'el-input__icon ' + this.custdialog.icon : 'el-input__icon icon-department'"
          :style="{
            fontSize: '17px',
            lineHeight: inputSuffixHeight + 'px',
          }"
        ></i
        >{{ custdialog.name }}</el-button
      >
      <div class="el-input el-input--suffix" v-else>
        <input
          type="text"
          readonly="readonly"
          v-model="inputVal"
          :name="inputName"
          v-validate="inputValidate"
          autocomplete="off"
          class="el-input__inner"
          :placeholder="placeholder"
          :style="{ height: inputSuffixHeight + 'px' }"
        />
        <span ref="inputSuffix" class="el-input__suffix">
          <span class="el-input__suffix-inner">
            <el-button slot="append" type="info" size="mini">
              <i
                :class="
                  this.custdialog.icon ? 'el-input__icon ' + this.custdialog.icon : 'el-input__icon icon-department'
                "
                :style="{
                  fontSize: '17px',
                  lineHeight: inputSuffixHeight + 'px',
                }"
              ></i
              >{{ custdialog.name }}</el-button
            >
          </span>
        </span>
      </div>
    </div>
    <ht-field-tail :writeable.sync="writeable" :fieldName="inputName" :inputValue="inputVal" />
    <span v-if="!inputWriteable">
      <span
        v-if="inputVal && !hideInput"
        class="el-tag el-tag--info el-tag--small"
        style="margin-right: 8px"
        @click.stop
      >
        <span class="el-select__tags-text">{{ inputVal }}</span>
      </span>
    </span>
    <el-dialog
      :visible.sync="customDialogShow"
      :title="title"
      :close-on-click-modal="false"
      :before-close="dialogCancel"
      append-to-body
      width="60%"
    >
      <el-container style="overflow: auto">
        <el-container>
          <el-header class="middle-header" v-if="searchConditions.filter(i => i.type == 1).length > 0">
            <template v-for="(item, index) in searchConditions">
              <!-- type: 1参数输入  2固定值 3关联表单字段  -->
              <el-input
                v-if="item.type == 1"
                size="small"
                :key="index"
                style="width: 200px; padding: 10px 0; margin-right: 10px"
                clearable
                :placeholder="placeholderText(item.comments)"
                prefix-icon="el-icon-search"
                v-model="queryParam[item.field]"
              ></el-input>
            </template>
            <el-button style="margin-left: 20px" size="small" type="primary" @click="search('params')">查询</el-button>
            <el-button size="small" @click="reset">重置</el-button>
          </el-header>
          <el-main style="padding: 0">
            <el-table
              v-loading="loading"
              :data="dialogData"
              ref="orgTable"
              stripe
              border
              max-height="500"
              size="medium"
              style="width: 100%"
            >
              <el-table-column align="center" width="50">
                <template slot-scope="scope">
                  <el-radio :label="scope.$index" v-model="selectIndex" class="textRadio">&nbsp; </el-radio>
                </template>
              </el-table-column>
              <el-table-column type="index" width="50" align="center" label="序号"></el-table-column>
              <el-table-column
                :show-overflow-tooltip="true"
                v-for="field in displayfield.filter(t => t.isShow)"
                :key="field.field"
                :prop="field.field"
                :label="field.comments"
                style="width: 100%"
                :formatter="formatterTime"
              >
                <template slot-scope="scope">
                  <div v-if="scope.row.isAdd">
                    <el-input v-model="scope.row[field.field]"></el-input>
                  </div>
                  <div v-else>{{ formatterTime(scope.row, scope.column) }}</div>
                </template>
              </el-table-column>
            </el-table>
          </el-main>
          <el-footer>
            <el-row type="flex" justify="end" style="padding-top: 15px" v-if="showPage">
              <el-pagination
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pagination.pageNo"
                :page-sizes="[10, 20, 50, 100]"
                :page-size="pagination.pageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
              ></el-pagination>
            </el-row>
          </el-footer>
        </el-container>
      </el-container>
      <span slot="footer" class="dialog-footer" style="text-align: center">
        <el-button size="small" v-if="custdialog.custDialog.isAdd" type="primary" @click="dialogAdd">新增</el-button>
        <el-button size="small" type="primary" @click="dialogConfirm">确认</el-button>
        <el-button size="small" @click="dialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from '@/core/utils.js'
import { Message } from 'element-ui'
import CustomQuery from '@/bus/CustomQuery.js'
import hotentUtils from '@/core/hotent-ui-util.js'

export default {
  name: 'eip-dialog',
  props: ['validate', 'value', 'name', 'permission', 'custdialog', 'placeholder', 'hideInput'],
  data() {
    return {
      inputSuffixHeight: 30,
      loading: false,
      writeable: true,
      inputSuffixWidth: 0,
      title: '',
      displayfield: [], //显示字段
      relatedConfig: {}, // 关联查询的配置
      customDialogShow: false,
      dialogData: [],
      selectIndex: '', // 选中下标
      selectRadio: '', // 选中数据
      queryParam: {},
      searchConditions: [], // 查询列表
      showPage: false, // 展示翻页
      pagination: {
        pageNo: 1,
        pageSize: 20,
      }, // 翻页
      total: 0,
    }
  },
  watch: {
    selectIndex: function (newV, oldV) {
      if (newV !== oldV) {
        this.selectRadio = this.dialogData[newV]
      }
    },
  },
  computed: {
    inputVal: {
      get: function () {
        return this.value
      },
    },
    // 允许编辑
    inputWriteable: function () {
      return this.writeable ? utils.getWriteable(this.permission) : this.writeable
    },
    inputValidate: function () {
      // var validateObj = this.$store.state.webFormIndex.validate
      return utils.addRequiredOrNot(this.permission, this.validate, {}, this)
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
  },
  created() {
    // 动态选项所绑定的关联查询返回了关联查询
    this.$on('dynamic-options:update', this.dynamicOptionResponse)
    this.$validator = this.$root.$validator
  },
  mounted() {
    //获取对话框按钮名称宽度
    if (this.$refs.inputSuffix) {
      this.inputSuffixWidth = this.$refs.inputSuffix.offsetWidth + 1
    }
  },
  methods: {
    // 动态加载选项
    dynamicLoadOption: function (alias) {
      this.$emit('dynamic-options:load', alias, {}, true)
    },
    // 动态关联查询配置
    dynamicOptionResponse: function (alias, data) {
      if (this.custdialog.custDialog.alias === alias) {
        this.relatedConfig = data
        // 获取查询参数
        // this.displayfield = JSON.parse(data.resultField)
        this.displayfield = this.custdialog.resultField
        // const relatedConditions = this.isArray(
        //   this.relatedConfig.conditionField
        //     ? JSON.parse(this.relatedConfig.conditionField)
        //     : []
        // )
        const customConditions = this.isArray(this.custdialog.custDialog.conditions)
        this.searchConditions = customConditions
        this.getDQuery()
        this.getListData()
      }
    },
    // 初始化参数
    getDQuery: function () {
      this.searchConditions.forEach(item => {
        // type=1，输入参数
        if (item.type == 1 && item.defaultValue) {
          this.$set(this.queryParam, item.field, item.defaultValue)
          // type=3，绑定表单字段
        } else if (item.type == 3) {
          const type = hotentUtils.BoPathType(item.bind)
          const _val = hotentUtils.getValueByConfigKey(this, item, 'bind', type === 'main')
          this.$set(this.queryParam, item.field, _val)
        }
      })
    },
    // 打开弹框
    showDialog(item) {
      this.title = this.custdialog.name + (this.inputName.split('-')[1] || '')
      const alias = this.custdialog.custDialog.alias
      if (!alias) {
        Message.error('对话框别名【' + alias + '】不存在！')
        return
      }
      this.customDialogShow = true
      if (this.displayfield.length > 0) {
        this.getDQuery()
        this.getListData()
        return
      }
      this.dynamicLoadOption(alias)
    },
    //重置
    reset: function () {
      this.queryParam = {}
      this.getDQuery()
      this.search()
    },
    //查询
    search: function () {
      this.pagination.pageNo = 1
      this.getListData()
    },
    // 处理翻页
    handleCurrentChange: function (val) {
      this.pagination.pageNo = val
      this.getListData()
    },
    // 单页数量控制
    handleSizeChange: function (val) {
      this.pagination.pageNo = 1
      this.pagination.pageSize = val
      this.getListData()
    },
    // 获取列表数据
    getListData: function () {
      this.loading = true
      const params = this.translateQuery(this.queryParam)
      CustomQuery._doQuery(this.relatedConfig, { ...params, ...this.pagination }, '2')
        .then(res => {
          if (res.pageResult && res.pageResult.pageNo) {
            this.showPage = true
            this.total = res.pageResult.total
          } else {
            this.total = 0
          }
          this.dialogData = res.records
          // 初始化选中项
          this.selectIndex = ''
          this.selectRadio = ''
          this.initSelect()
        })
        .finally(() => {
          this.loading = false
        })
    },
    initSelect: function () {
      let value
      if (this.custdialog.custDialog.selectConfig) {
        value = this.inputVal
      } else {
        value =
          typeof this.inputVal === 'string' && this.inputVal.length > 0 ? JSON.parse(this.inputVal) : this.inputVal
      }
      this.dialogData.forEach((item, index) => {
        if (this.custdialog.custDialog.selectConfig) {
          if (value === item[this.custdialog.custDialog.selectConfig]) {
            this.selectRadio = item
            this.selectIndex = index
          }
        } else {
          let status = true
          this.displayfield.forEach(field => {
            // console.log(item[field.field], value[field.field])
            // 已选中值不匹配上
            if (item[field.field] !== value[field.field]) {
              status = false
            }
          })
          if (status) {
            this.selectRadio = item
            this.selectIndex = index
          }
        }
      })
    },
    removeSelect: function () {
      this.selectIndex = ''
      this.selectRadio = ''
      this.$emit('input', '')
      this.handleValidate()
    },
    // 确定
    dialogConfirm: function () {
      if (!this.selectRadio) {
        Message.error(this.title)
        return
      }
      this.customDialogShow = false
      const setValueConfig = this.custdialog.custDialog.setValueConfig
      // 设置回填
      if (setValueConfig && setValueConfig.length > 0) {
        setValueConfig.forEach(item => {
          hotentUtils.setValueByConfigKey(this, item, 'value', this.selectRadio[item.key])
        })
      }
      let select
      if (this.custdialog.custDialog.selectConfig) {
        select = this.selectRadio[this.custdialog.custDialog.selectConfig]
      } else {
        select = {}
        this.displayfield.forEach(item => {
          select[item.field] = this.selectRadio[item.field]
        })
        select = JSON.stringify(select)
      }
      this.$emit('input', select)
      this.handleValidate()
    },
    //新增按钮
    dialogAdd: function () {
      let addData = { isAdd: true }
      this.custdialog.resultField.forEach(item => {
        if (item.isShow) {
          addData[item.field] = ''
        }
      })
      this.dialogData.push(addData)
    },
    //取消按钮
    dialogCancel: function () {
      this.customDialogShow = false
      this.queryParam = {}
      this.pagination.pageNo = 1
      this.getDQuery()
      this.selectIndex = ''
      this.selectRadio = ''
    },
    placeholderText: function (name) {
      return '请输入' + name + '查询'
    },
    // 转译查询条件
    translateQuery: function (param) {
      let query = {}
      this.searchConditions.forEach(item => {
        let value
        // type: 2 固定参数
        if (item.type == 2) {
          value = item.defaultValue
        } else {
          value = param[item.field] ? param[item.field] : null
        }
        this.$set(query, item.field, value ? this.filterType(item.valueType, value) : undefined)
      })
      return query
    },
    handleValidate: function () {
      this.$nextTick(() => {
        // this.$validator.validate(this.inputName)
        // this.$validator.validate('custom-form.' + this.inputName)
      })
    },
    filterType: function (type, value) {
      return type === 'array' ? [value] : value
    },
    isArray: function (data) {
      return Array.isArray(data) ? data : []
    },
    // 对话框数据时间戳转换为时间
    formatterTime: function (row, column) {
      let key = column.property
      let val = row[key]
      let label = column.label
      if (typeof val === 'number' && (val + '').length === 13 && label.indexOf('时间') > -1) {
        return utils.formatDate(val)
      } else {
        return val
      }
    },
  },
}
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__header {
  padding: 20px;
}
::v-deep .el-button--mini {
  padding: 0px 15px;
  font-size: 12px;
  border-radius: 3px;
  height: 100%;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
}
::v-deep .el-button--info {
  background-color: #f5f7fa;
  border-color: #e4e7ed;
  color: #c0c4cc;
}
::v-deep .el-input__suffix {
  position: absolute;
  height: 100%;
  right: 0px !important;
  top: 0;
  text-align: center;
  color: #c0c4cc;
  -webkit-transition: all 0.3s;
  transition: all 0.3s;
  pointer-events: none;
  z-index: 10;
}
.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.left-aside {
  border-right: 1px solid #eee;
  padding: 10px;
}

.middle-header {
  height: unset !important;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
  margin: 10px 0;
  .search-item {
    display: flex;
    // width: 33.33%;
    margin-right: 12px;
  }
}

.right-aside {
  border-left: 1px solid #eee;
}

.select-aside {
  border-left: 1px solid #eee;
}

.select-header {
  border-bottom: 1px solid #eee;
  height: 52px !important;
}

.select-header > span {
  padding: 10px 0;
  line-height: 53px;
}
.select-tree-div {
  height: calc(100% - 60px);
  overflow-y: auto;
  min-height: unset;
}
::v-deep .el-dialog__body {
  padding: 0;
  height: calc(100% - 120px);
  overflow-y: auto;
}

::v-deep .el-card__header {
  padding: 10px;
}

::v-deep .el-card__body {
  padding: 10px;
}

.org-find-card ::v-deep .el-card__header {
  background: #f5f7fa;
}

::v-deep .el-main {
  padding: 0 20px !important;
}

.button-group {
  width: 70px;
  height: 170px;
  margin: 0px auto;
  position: relative;
  top: 50%;
  -webkit-transform: translateY(-50%);
  -moz-transform: translateY(-50%);
  -ms-transform: translateY(-50%);
  -o-transform: translateY(-50%);
  transform: translateY(-50%);
}

.button-group > button {
  display: block;
  margin: 8px 0;
}
@media (max-width: 1280px) {
  ::v-deep .el-dialog {
    width: 96% !important;
    margin-top: 2vh !important;
  }
}
::v-deep.el-dialog__wrapper {
  &::-webkit-scrollbar {
    width: 0;
    background-color: transparent;
  }
}

::v-deep .el-dialog {
  min-height: 400px;
}
@media (max-height: 960px) {
  ::v-deep .el-dialog__body .el-container {
    height: 100% !important;
  }
}
::v-deep .el-divider--vertical {
  height: 100%;
}
</style>

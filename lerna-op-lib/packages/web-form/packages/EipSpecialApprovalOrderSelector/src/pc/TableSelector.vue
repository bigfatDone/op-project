<template>
  <el-container class="e_c auto_height fullheight">
    <el-container class="fullheight">
      <div class="header__search" v-if="isEdit">
        <el-select
          class="header__input"
          style="max-width: 120px"
          v-model="searchParams.baSearchParams.business_year"
          size="small"
        >
          <el-option v-for="item in yearsList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
        </el-select>
        <el-select
          class="header__input"
          style="max-width: 120px"
          v-model="businessTypeCode"
          size="small"
          :disabled="!canSelect"
        >
          <el-option v-for="item in businessTypeList" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
        <el-select class="header__input" style="max-width: 120px" v-model="searchParams.status" size="small" disabled>
          <el-option v-for="item in flowCenterStatus" :key="item.value" :label="item.label" :value="item.value">
          </el-option>
        </el-select>
        <el-input
          size="small"
          style="max-width: 200px"
          class="header__input"
          clearable
          @clear="clear"
          placeholder="请输入标题关键字"
          prefix-icon="el-icon-search"
          @keyup.enter.native="search"
          v-model="searchParams.name"
        ></el-input>
        <el-input
          size="small"
          style="max-width: 200px"
          class="header__input"
          clearable
          @clear="clear"
          placeholder="特批流程编号精确查询"
          prefix-icon="el-icon-search"
          @keyup.enter.native="search"
          v-model="searchParams.id"
        ></el-input>
        <div class="search__btn">
          <el-button size="mini" type="primary" icon="el-icon-search" @click="search" :disabled="loading"
            >查询</el-button
          >
          <el-button size="mini" :disabled="loading" @click="reset" icon="el-icon-refresh">重置</el-button>
        </div>
      </div>
      <el-main style="padding-top: 15px">
        <el-table
          :data="data"
          v-loading="loading"
          ref="selectorTable"
          stripe
          border
          :highlight-current-row="single"
          @row-click="handleRowClick"
          @select="handleTableSelect"
          @select-all="handleTableSelect"
          class="ht-selector__table"
          :size="sizeType"
        >
          <el-table-column type="selection" align="center" width="45" v-if="!this.single && isEdit"></el-table-column>
          <el-table-column align="center" width="50" v-if="this.single">
            <template slot-scope="scope">
              <el-radio v-model="selectedId" :label="scope.row.id"></el-radio>
            </template>
          </el-table-column>
          <el-table-column
            align="center"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            v-for="(column, index) in tableColumns"
            :key="index"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :disabled="hideTip(column.tipField, scope.row[column.tipField])"
                :content="scope.row[column.tipField]"
                placement="top"
              >
                <div class="cell" v-if="column.type == 'timestamp'">
                  {{ scope.row[column.prop] | dateformat('yyyy-MM-dd HH:mm:ss') }}
                </div>
                <div class="cell link" v-else-if="column.prop === 'name'" @click.stop="toDetail(scope.row)">
                  {{ scope.row[column.prop] }}
                </div>
                <div class="cell one" v-else-if="column.tipField">{{ scope.row[column.prop] }}</div>
                <div class="cell" v-else>{{ scope.row[column.prop] }}</div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer class="ht-footer__pagination" height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            :pager-count="5"
            layout="total, sizes, prev, pager, next ,jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
    <el-aside width="80px" class="right-aside" v-if="isEdit">
      <div class="selector-button-group">
        <el-button :size="sizeType" @click="move('up')">上移</el-button>
        <el-button :size="sizeType" @click="move('down')">下移</el-button>
        <el-button :size="sizeType" @click="removeSelected">删除</el-button>
        <el-button :size="sizeType" @click="clearAllSelects">清空</el-button>
      </div>
    </el-aside>
    <el-aside width="200px" class="select-aside" v-if="isEdit">
      <el-header class="select-header">
        <span style="font-size: 14px">已选择</span>
      </el-header>
      <div class="select-tree-div">
        <el-tree
          small
          ref="selectTree"
          node-key="id"
          :props="treeProps"
          :data="selects"
          :default-checked-keys="defaultCheckedKeys"
          show-checkbox
          check-on-click-node
        ></el-tree>
      </div>
    </el-aside>
  </el-container>
</template>
<script>
import utils from '@/core/hotent-ui-util.js'
import baseUrlInst from '@/request/baseURL'
import { FLOW_CENTER_STATUS, BUTIE_TYPE } from '@/helper/constant'
export default {
  name: 'table-selector',
  props: {
    selectLabel: {
      type: String,
      default: 'name',
    },
    tableColumns: {
      type: Array,
      default: () => {
        return []
      },
    },
    value: {
      type: Array,
      default: () => {
        return []
      },
    },
    data: Array,
    single: {
      type: Boolean,
      default: false,
    },
    //服务端分页
    pagination: {
      type: Object,
      default: () => {
        return {
          page: 1,
          pageSize: 20,
          total: 0,
          showTotal: true,
        }
      },
    },
  },
  data() {
    return {
      sizeType: 'small',
      loading: false,
      isEdit: false,
      canSelect: true,
      businessTypeCode: '',
      searchParams: {
        name: '',
        id: '',
        status: 'END',
        baSearchParams: {},
        bizParams: {},
        tpParams: {},
      },
      //客户端分页
      paging: {
        page: 1,
        pageSize: 10,
      },
      selectedId: null,
      selects: [],
      defaultCheckedKeys: [],
      currentSelectData: [],
    }
  },
  computed: {
    treeProps: function () {
      return { label: this.selectLabel }
    },
    yearsList() {
      const years = []
      let date = new Date()
      let year = date.getFullYear() - 1
      for (let i = 0; i < 3; i++) {
        if (i == 1) {
          years.push({
            label: '今年',
            value: String(year + i),
          })
        } else {
          years.push({
            label: year + i,
            value: String(year + i),
          })
        }
      }
      return years
    },
    flowCenterStatus() {
      return Object.keys(FLOW_CENTER_STATUS).map(key => {
        key = {
          value: key,
          label: FLOW_CENTER_STATUS[key],
        }
        return key
      })
    },
    businessTypeList() {
      const list = [
        {
          value: '',
          label: '全部',
        },
        {
          value: 'decoration_sample_subsidy_project',
          label: '装修/样品补贴',
        },
        {
          value: 'market_subsidy_project',
          label: '卖场补贴',
        },
      ]
      return list
    },
  },
  watch: {
    data: function (newVal) {
      if (newVal && newVal.length > 0) {
        this.syncCheckedStatus()
      }
    },
    selects: {
      handler(val) {
        this.currentSelectData = val
      },
      deep: true,
    },
    businessTypeCode: function (newVal) {
      if (newVal) {
        this.searchParams.tpParams = {
          bu_tie_lei_xing: this.businessTypeCode,
        }
      } else {
        this.searchParams.tpParams = {}
      }
    },
  },
  created() {
    if (sessionStorage.getItem('tpWebformSession')) {
      const tpWebformSession = JSON.parse(sessionStorage.getItem('tpWebformSession'))
      this.businessTypeCode =
        tpWebformSession.businessTypeCode == '9' ? 'decoration_sample_subsidy_project' : 'market_subsidy_project'
      this.searchParams.baSearchParams = {
        business_year: tpWebformSession.businessYear,
        belong_classify_type: tpWebformSession.belongClassifyType,
        business_type_code: '14',
      }
      if (tpWebformSession.orgCode) {
        this.businessTypeCode = ''
        this.searchParams.baSearchParams.org_code = tpWebformSession.orgCode
        this.canSelect = true
      }
      if (tpWebformSession.shopNo) this.searchParams.bizParams.dian_mian_bian_ma = tpWebformSession.shopNo
    }
    // 组件初始化时，复制一份分页信息
    this.oldPaging = { ...this.paging }
    if (this.$smallScreenDialog) {
      this.sizeType = 'mini'
    }
  },
  methods: {
    hideTip(tipField, val) {
      if (!tipField || !val) {
        return true
      }
      return false
    },
    getSelectedData() {
      return this.currentSelectData
    },
    // 同步已选行到已选数据中去
    syncSelection2selects() {
      // 复制一份当前已选数据
      let tmpSelects = [...this.selects]
      // 先将当前页中的数据从已选数据中移除
      tmpSelects = tmpSelects.filter(i => !this.data.some(j => j.id == i.id))
      // 将剩余的已选数据与当前页选中的数据合并
      tmpSelects = [...tmpSelects, ...this.$refs.selectorTable.selection]
      // 数组去重
      this.selects = tmpSelects.unique('id')

      this.defaultCheckedKeys = this.defaultCheckedKeys.concat(this.$refs.selectorTable.selection.extractByKey('id'))
    },
    // 同步已选数据在Table中的选中状态
    syncCheckedStatus() {
      this.selectedId = null
      if (this.single) {
        this.selects.length === 1 && (this.selectedId = this.selects[0].id)
      } else {
        if (!this.$refs.selectorTable || !this.$refs.selectorTable.selection) {
          throw '未获取到数据列表，无法选择数据。'
        }
        this.$refs.selectorTable.clearSelection()
        this.selects.length > 0 &&
          setTimeout(() => {
            this.selects.forEach(m => {
              let row
              if (
                this.data.some(n => {
                  if (utils.objectEquals(m, n, ['id'])) {
                    row = n
                    return true
                  }
                  return false
                })
              ) {
                this.$refs.selectorTable.toggleRowSelection(row)
              }
            })
          })
      }
    },
    onShow({ initSelectors, isEdit } = options) {
      this.isEdit = isEdit
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        this.selects = [...this.value]
      } else {
        this.selects = initSelectors
      }
      this.defaultCheckedKeys = this.selects.extractByKey('id')
      if (!isEdit) {
        if (this.defaultCheckedKeys.length == 0) return
        this.searchParams.id = this.defaultCheckedKeys
      }
      this.reset()
    },
    onHide(sure) {
      // 在隐藏选择器时，如果点击的是确定按钮，则将当前选中数据更新到外部的v-model对象上
      if (sure) {
        this.$emit('input', this.selects)
      }
    },
    getQueryFilter(isPageChange) {
      let queryFilter = {
        ...this.searchParams,
        pageBean: this.paging,
      }
      return queryFilter
    },
    // 加载数据，根据当前的搜索关键词及分页条件
    load(isPageChange) {
      this.loading = true

      this.$emit('load', this.getQueryFilter(isPageChange), () => {
        this.loading = false
      })
    },
    // 搜索事件
    search() {
      if (this.loading) {
        return
      }
      this.paging = this.oldPaging
      this.load()
    },
    // 重置事件
    reset() {
      this.$emit('reset')
      if (this.canSelect) {
        this.businessTypeCode = ''
      }
      this.searchParams.name = ''
      if (this.idEdit) this.searchParams.id = ''
      this.paging = this.oldPaging
      this.load()
    },
    clear() {
      this.reset()
    },
    handleRowClick(row, column, event) {
      if (this.single) {
        this.selects = [row]
        this.selectedId = row.id
        this.defaultCheckedKeys = []
        this.defaultCheckedKeys.push(this.selectedId)
      } else {
        if (!this.$refs.selectorTable || !this.$refs.selectorTable.selection) {
          throw '未获取到数据列表，无法选择数据。'
        }
        let _tag = true
        this.$refs.selectorTable.selection.forEach(m => {
          if (m === row) {
            // 已选中该行时，取消选中状态
            this.$refs.selectorTable.toggleRowSelection(row, false)
            _tag = false
          }
        })
        // 非取消选中情况下，将当前行设置为选中状态
        _tag && this.$refs.selectorTable.toggleRowSelection(row)
        this.syncSelection2selects()
      }
      this.$emit('row-click', row, column, event)
    },
    handleTableSelect(selection, row) {
      this.syncSelection2selects()
      this.$emit('select', selection, row)
    },
    handleSizeChange(size) {
      this.paging.pageSize = size
      this.load()
    },
    handleCurrentChange(currentPage) {
      this.paging.page = currentPage
      this.load(true)
    },
    move(direct) {
      let selectedAry = this.$refs.selectTree.getCheckedNodes()
      // 将调整顺序之后的数组赋值给Tree
      this.selects = utils.arrayMove(this.selects, selectedAry, direct)
      setTimeout(() => {
        // 调整顺序后恢复勾选状态
        this.$refs.selectTree.setCheckedNodes(selectedAry)
      })
    },
    removeSelected() {
      let selectedAry = this.$refs.selectTree.getCheckedNodes()
      selectedAry.forEach(item => {
        this.selects.remove(item)
      })
      this.syncCheckedStatus()
    },
    clearAllSelects() {
      this.selects = []
      this.syncCheckedStatus()
    },
    toDetail(row) {
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      window.open(flowUrl + '/work-flow/instance-flow?instId=' + row.id)
    },
  },
}
</script>
<style lang="scss" scoped>
.el-table .cell {
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: normal;
  word-break: break-all;
  line-height: 23px;
  padding-left: 0px;
  padding-right: 0px;
}
.el-table .one {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.el-table .link {
  color: #f39d47;
  cursor: pointer;
}
.e_c {
  background: #fff;
  width: 100%;
  border: 1px solid #eee;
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
}

.selector-button-group {
  width: 60px;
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

.selector-button-group > button {
  display: block;
  margin: 8px 0;
}

::v-deep .el-footer {
  padding: 10px 20px;
  overflow: hidden;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  -ms-flex-negative: 0;
  flex-shrink: 0;
}

::v-deep .el-tree__empty-text {
  font-size: 13px;
}

::v-deep .el-pagination__sizes {
  margin-top: -2px;
}

::v-deep span.el-radio__label {
  display: none;
}

.pagination-class ::v-deep {
  padding: 10px;
}

.pagination-class ::v-deep .el-pagination__total {
  margin-right: 5px;
}

.pagination-class ::v-deep .el-pagination__sizes {
  margin-right: 5px;
}

.pagination-class ::v-deep .el-pagination__jump {
  margin-left: 10px;
}
.header__search {
  display: flex;
  padding: 10px 0;
}
.header__search .header__input {
  margin-left: 15px;
}
.search__btn {
  margin-left: 20px;
}
</style>

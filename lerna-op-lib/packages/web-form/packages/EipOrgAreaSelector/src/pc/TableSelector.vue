<template>
  <el-container class="e_c auto_height fullheight">
    <el-form :model="searchParams" label-position="right" label-width="100px" ref="form" style="padding-right: 50px">
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="所属事业部">
            <span>{{ searchParams.belongMarketClassifyName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="16">
          <el-form-item label="行政区划">
            <op-region-select
              v-model="searchParams.regexpRegionId"
              :type="4"
              :isShowCountry="true"
              :disabledLength="1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="7">
          <el-form-item label-width="0px">
            <el-button size="small" icon="el-icon-delete" type="danger" @click="reset('handle')"> 置空 </el-button>
            <el-button style="margin-left: 15px" size="small" icon="el-icon-search" type="primary" @click="search">
              搜索
            </el-button>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <el-main style="padding-top: 15px">
      <el-table
        :data="data"
        v-loading="loading"
        ref="selectorTable"
        stripe
        border
        :highlight-current-row="true"
        @row-click="handleRowClick"
        @select="handleTableSelect"
        @select-all="handleTableSelect"
        class="ht-selector__table"
        :size="sizeType"
      >
        <el-table-column align="center" width="50">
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
          pageSize: 10,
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
        belongMarketClassifyList: [],
        belongMarketClassifyName: '',
        regexpRegionId: '',
      },
      //客户端分页
      paging: {
        page: 1,
        pageSize: 20,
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
    if (sessionStorage.getItem('jyqyWebformSession')) {
      const jyqyWebformSession = JSON.parse(sessionStorage.getItem('jyqyWebformSession'))
      if (jyqyWebformSession.belongMarketClassify)
        this.searchParams.belongMarketClassifyList = [jyqyWebformSession.belongMarketClassify]
      if (jyqyWebformSession.belongMarketClassifyName)
        this.searchParams.belongMarketClassifyName = jyqyWebformSession.belongMarketClassifyName
      if (jyqyWebformSession.regexpRegionId)
        this.searchParams.regexpRegionId = String(jyqyWebformSession.regexpRegionId)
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
      this.selects.length === 1 && (this.selectedId = this.selects[0].id)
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
        belongMarketClassifyList: this.searchParams.belongMarketClassifyList,
        regexpRegionId: this.searchParams.regexpRegionId,
        ...this.paging,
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
    reset(type) {
      this.$emit('reset')
      if (type == 'handle') {
        this.searchParams.regexpRegionId = '1'
      }
      this.paging = this.oldPaging
      this.load()
    },
    clear() {
      this.reset()
    },
    handleRowClick(row, column, event) {
      this.selects = [row]
      this.selectedId = row.id
      this.defaultCheckedKeys = []
      this.defaultCheckedKeys.push(this.selectedId)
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

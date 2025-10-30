<template>
  <el-container class="e_c auto_height fullheight ">
    <el-container class="fullheight">
      <div class="ht-header__search" v-if="showSearchBox">
        <el-input
          size="small"
          style="max-width:200px"
          class="ht-header__input"
          clearable
          @clear="clear"
          :placeholder="searchPlaceholder"
          prefix-icon="el-icon-search"
          @keyup.enter.native="search"
          v-model="searchWord"
        ></el-input>
        <div class="ht-search__btn">
          <el-button
            size="small"
            type="primary"
            icon="el-icon-search"
            style="margin-left: 10px;"
            @click="search"
            :disabled="loading"
            >查询</el-button
          >
          <el-button
            size="small"
            :disabled="loading"
            @click="reset"
            icon="el-icon-refresh"
            >重置</el-button
          >
        </div>
      </div>
      <el-main style="padding:0">
        <el-table
          :data="data"
          v-loading="loading"
          ref="selectorTable"
          stripe
          border
          :highlight-current-row="single"
          @row-click="handleRowClick"
          @select="handleTableSelect"
          @select-all="handleAllTableSelect"
          class="ht-selector__table"
          :size="sizeType"
        >
          <el-table-column
            type="selection"
            align="center"
            width="45"
            v-if="!this.single"
          ></el-table-column>
          <el-table-column align="center" width="50" v-if="this.single">
            <template slot-scope="scope">
              <el-radio v-model="selectedId" :label="scope.row.id"></el-radio>
            </template>
          </el-table-column>
          <el-table-column
            v-if="sizeType == 'small'"
            type="index"
            width="60"
            align="center"
            label="序号"
          ></el-table-column>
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
                placement="top-end"
              >
                <div class="cell" v-if="column.type == 'timestamp'">
                  {{
                    scope.row[column.prop] | dateformat('YYYY-MM-DD HH:mm:ss')
                  }}
                </div>
                <div class="cell" v-else>{{ scope.row[column.prop] }}</div>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer class="ht-footer__pagination" height="50px" v-if="showPagination">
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
    <!-- <el-aside width="80px" class="right-aside">
      <div class="selector-button-group">
        <el-button :size="sizeType" @click="move('up')">上移</el-button>
        <el-button :size="sizeType" @click="move('down')">下移</el-button>
        <el-button :size="sizeType" @click="removeSelected">删除</el-button>
      </div>
    </el-aside> -->
    <el-aside width="140px" class="select-aside">
      <el-header class="select-header">
        <span style="font-size: 14px; margin-right: 10px;">已选择</span>
        <el-button type="danger" :size="sizeType" @click="clearAllSelects">清空</el-button>
      </el-header>
      <div class="select-tree-div">
        <el-tag 
          v-for="item of selects" 
          :key="item[checkedStatusKey]" 
          style="margin: 5px" 
          class="item" 
          closable 
          @close="removeItem(item)"
        >
          {{ item[checkedStatusKey] }}
        </el-tag>
      </div>
    </el-aside>
  </el-container>
</template>
<script>
import utils from '@/hotent-ui-util.js'
// import { setTimeout } from 'timers'

export default {
  name: 'ht-selector',
  props: {
    searchPlaceholder: {
      type: String,
      default: '',
    },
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
          total: 31214,
          showTotal: true,
        }
      },
    },
    quickSearchProps: {
      type: [String, Array],
      required: true,
    },
    //唯一标识字段
    primaryField: {
      type: String,
      default: '',
    },
    showSearchBox: {
      type: Boolean,
      default: true,
    },

    checkedStatusKey: {
      type: String,
      default: 'id',
    },
    showPagination: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      sizeType: 'small',
      loading: false,
      searchWord: null,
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
    treeProps: function() {
      return { label: this.selectLabel }
    },
    curSelectedRowIds: function() {
      return this.selects.map(item => item[this.checkedStatusKey])
    },
  },
  watch: {
    data: function(newVal) {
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
  },
  created() {
    // 组件初始化时，复制一份分页信息
    this.paging = { ...this.pagination }
    this.oldPaging = { ...this.paging }
    if (this.$smallScreenDialog) {
      this.sizeType = 'mini'
    }
  },
  methods: {
    removeItem(item) {
      this.selects.remove(item)
      this.syncCheckedStatus()
    },
    hideTip(tipField, val) {
      if (!tipField || !val) {
        return true
      }
      return false
    },
    getSelectedData() {
      return this.currentSelectData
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
        if (this.selects.length > 0) {
          this.$nextTick(() => {
            this.data.some(n => {
              if (this.curSelectedRowIds.indexOf(n[this.checkedStatusKey]) > -1){
                this.$refs.selectorTable.toggleRowSelection(n, true)
              }
            })
          })
        }
      }
    },
    onShow(initSelectors) {
      // 每一次显示选择器时，重置当前选中数据为外部的v-model对象
      if (!initSelectors) {
        this.selects = [...this.value]
      } else {
        this.selects = initSelectors
      }
      this.defaultCheckedKeys = []
      this.selects.forEach(item => {
        this.defaultCheckedKeys.push(item.id)
      })
      this.syncCheckedStatus()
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
        querys: [],
        pageBean: this.paging,
      }

      if (
        this.quickSearchProps &&
        this.quickSearchProps.constructor == String &&
        this.searchWord
      ) {
        //有搜索条件并且不是切换分页的时候，重置分页
        if (!isPageChange) {
          queryFilter.pageBean.page = 1
        }

        let props = this.quickSearchProps.split(',')
        props.forEach(item => {
          let query = {
            property: item,
            value: this.searchWord,
            group: 'main',
            operation: 'LIKE',
            relation: 'OR',
          }
          queryFilter.querys.push(query)
        })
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
      this.searchWord = null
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
        // 如选中列表已存在则是反选，需要主动移除此项
        const index = this.selects.findIndex((item) => item[this.checkedStatusKey] === row[this.checkedStatusKey])
        if (index !== -1) {
          this.selects.splice(index, 1)
        } else {
          this.selects.push(row)
        }
      }
      this.$emit('row-click', row, column, event)
    },
    handleTableSelect(selection, row) {
      console.log('selection', selection)
      console.log('row', row)
      const index = this.selects.findIndex((item) => item[this.checkedStatusKey] === row[this.checkedStatusKey])
      if (index !== -1) {
        this.selects.splice(index, 1)
      } else {
        this.selects.push(row)
      }
      this.$emit('select', selection, row)
    },
    handleAllTableSelect(selection) {
      const currentTableData = this.data
      // selects是所有分页的选择数据，currentTableData是当前分页的数据，
      if (selection.length === currentTableData.length) {
        // 当val的长度等于当前分页的数据长度时，说明当前分页的数据全部选中
        // 此时需要将所有分页的数据都选中
        this.selects = [...this.selects, ...currentTableData]
        // 去重
        this.selects = this.selects.filter((item, index, self) => {
          return self.findIndex((n) => n[this.checkedStatusKey] === item[this.checkedStatusKey]) === index
        })
      } else {
        // 当val的长度不等于当前分页的数据长度时，说明当前分页的数据没有全部选中
        // 此时需要将所有分页的数据都取消选中
        this.selects = this.selects.filter((item) => {
          return currentTableData.findIndex((n) => n[this.checkedStatusKey] === item[this.checkedStatusKey]) === -1
        })
      }
      this.$emit('select-all', selection)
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
  },
}
</script>
<style lang="scss" scoped>
.ht-header__search {
  padding: 5px 10px;
}
.ht-search__btn {
  display: inline-block;
}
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
  height: calc(100% - 70px);
  padding: 5px;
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
</style>

<template>
  <el-main ref="tablePanel" class="ht-table-panel">
    <div v-if="!noHeader" ref="toolbarPanel" class="toolbar-panel">
      <div
        v-if="!justShowSearch"
        class="toolbar-panel__search"
        :class="{ 'ht-quick__search': !hideTableSearch }"
      >
        <div class="search-container__col">
          <ht-input
            v-if="quickSearchConfig && quickSearchConfig.length > 0"
            ref="quickSearch"
            v-model.lazy="quickSearchWord"
            class="quick-search"
            :style="quickSearchWidthStyle"
            :placeholder="quickSearchPlaceholder"
            :autofocus="true"
            :disabled="loading || showAdvancedSearch"
            :debounce="2000"
            @keydown.enter.native="quickSearch"
          >
            <el-button
              slot="append"
              :disabled="loading || showAdvancedSearch"
              icon="el-icon-search"
              @click="quickSearch"
            ></el-button>
          </ht-input>
          <el-divider
            v-if="
              quickSearchConfig &&
                quickSearchConfig.length > 0 &&
                $slots.toolbar &&
                $slots.toolbar.length > 0
            "
            direction="vertical"
          ></el-divider>
          <slot name="toolbar"></slot>
        </div>
        <div class="common-tools">
          <el-button
            v-if="hasSearchPanel && !justShowSearch"
            type="text"
            @click="showAdvancedSearch = !showAdvancedSearch"
          >
            {{ showAdvancedSearch ? '基础搜索' : '高级搜索' }}
            <i
              :class="
                showAdvancedSearch ? 'el-icon-arrow-up' : 'el-icon-arrow-down'
              "
            ></i>
          </el-button>
          <el-tooltip v-if="showExport" content="导出数据" placement="top">
            <el-button @click="$emit('export')">
              <ht-icon name="arrow" />
            </el-button>
          </el-tooltip>
          <el-tooltip
            v-if="showCustomColumn && !isCardView"
            content="自定义列"
            placement="top"
          >
            <el-button @click="customColumnDialogVisible = true">
              <ht-icon name="setting" />
            </el-button>
          </el-tooltip>
          <el-button-group v-if="multiViewSwitch" class="multiview-switcher">
            <el-tooltip content="卡片视图" placement="top">
              <el-button
                :type="isCardView ? 'primary' : 'default'"
                @click="isCardView = true"
              >
                <ht-icon name="block" />
              </el-button>
            </el-tooltip>
            <el-tooltip content="表格视图" placement="top">
              <el-button
                :type="isCardView ? 'default' : 'primary'"
                @click="isCardView = false"
              >
                <ht-icon name="line" />
              </el-button>
            </el-tooltip>
          </el-button-group>
        </div>
      </div>
    </div>
    <el-collapse-transition>
      <div v-show="showAdvancedSearch || justShowSearch" ref="searchPanel">
        <slot name="search"></slot>
      </div>
    </el-collapse-transition>
    <el-table
      v-if="!isCardView"
      ref="htTable"
      v-loading="loading"
      :style="{ height: `${tableMaxHeight}` + 'px' }"
      :data="data"
      stripe
      border
      :show-header="showHeader"
      :max-height="tableMaxHeight"
      :default-querys="defaultQuerys"
      :highlight-current-row="highlightCurrentRow"
      :empty-text="emptyText"
      :header-row-class-name="headerRowClassName"
      class="ht-table"
      size="mini"
      @row-click="handleRowClick"
      @select="handleTableSelect"
      @select-all="handleTableSelect"
      @sort-change="handleSortChange"
      @filter-change="handleFilterChange"
      @selection-change="selection => $emit('selection-change', selection)"
    >
      <el-table-column
        v-if="selectable"
        type="selection"
        align="center"
        width="45"
      />
      <slot></slot>
    </el-table>
    <div
      v-else
      v-loading="loading"
      class="ht-card"
      :style="{ height: `${tableMaxHeight}` + 'px' }"
    >
      <template v-if="loading || (data && data.length > 0)">
        <div v-if="cardItemMode" class="ht-card__container">
          <el-card
            v-for="(item, index) in data"
            :key="index"
            shadow="hover"
            @click.native="$emit('card-click', item)"
          >
            <slot name="card" :item="item"></slot>
          </el-card>
        </div>
        <div v-else>
          <slot name="card" :data="data"></slot>
        </div>
      </template>
      <div v-else class="el-table__empty-block">
        <span class="el-table__empty-text">
          {{ emptyText || t('el.table.emptyText') }}
        </span>
      </div>
    </div>
    <div v-if="!nopagination" ref="paginationPanel" class="pagination-panel">
      <el-row type="flex" :justify="paginationJustify">
        <el-pagination
          small
          :disabled="loading"
          :current-page="pagination.page"
          :page-sizes="pageSizes"
          :page-size="pagination.pageSize"
          :pager-count="pagerCount"
          :background="$paginationBackground"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        ></el-pagination>
      </el-row>
    </div>
    <custom-column
      :custom-columns="customColumns"
      :visible.sync="customColumnDialogVisible"
      @apply-custom-column="handleApplyCustomColumn"
    ></custom-column>
  </el-main>
</template>
<script>
import Locale from '../../../src/mixins/locale'
import Emitter from '../../../src/mixins/emitter'
import utils from '../../../src/utils.js'
import CustomColumn from './CustomColumn.vue'

export default {
  name: 'HtTable',
  components: { CustomColumn },
  mixins: [Locale, Emitter],
  props: {
    justShowSearch: {
      //为true时只显示高级搜索中的查询条件
      type: Boolean,
      default: false,
    },
    paginationJustify: {
      type: String,
      default: 'start',
      validator: function(value) {
        return ['start', 'end', 'center'].indexOf(value) !== -1
      },
    },
    data: Array,
    showHeader: {
      type: Boolean,
      default: true,
    },
    pageResult: {
      type: Object,
      default: () => {
        return { page: 1, pageSize: 50, total: 0 }
      },
    },
    pageSizes: {
      type: Array,
      default: () => {
        return [10, 20, 50, 100, 200, 300, 500]
      },
    },
    pagerCount: {
      type: Number,
      default: 11,
    },
    nopagination: {
      type: Boolean,
      default: false,
    },
    highlightCurrentRow: {
      type: Boolean,
      default: false,
    },
    selectable: {
      type: Boolean,
      default: true,
    },
    quickSearchProps: [String, Array],
    headerRowClassName: [String, Function],
    showExport: {
      type: Boolean,
      default: true,
    },
    showCustomColumn: {
      type: Boolean,
      default: true,
    },
    defaultQuerys: {
      type: Array,
      default() {
        return []
      },
    },
    defaultSorter: {
      type: Array,
      default() {
        return []
      },
    },
    isLoadTable: {
      //是否默认在mounted函数中请求table数据
      type: Boolean,
      default: true,
    },
    quickSearchWidth: {
      type: Number,
      default: 400,
    },
    customTableHeight: {
      type: [String, Number], //自定义传入固定高度
      validator: val => {
        if (typeof val == 'number') {
          return val > 0
        } else if (typeof val == 'string') {
          const numVal = Number(val)
          return !isNaN(numVal) && numVal > 0
        } else {
          return false
        }
      },
    },
    multiViewSwitch: {
      // 是否支持多视图切换
      type: Boolean,
      default: false,
    },
    cardView: {
      // 是否卡片视图
      type: Boolean,
      default: false,
    },
    cardItemMode: {
      // 是否单个卡片模式
      type: Boolean,
      default: true,
    },
    noHeader: {
      // 不显示整个工具栏
      type: Boolean,
      default: false,
    },
    emptyText: String,
    rowClickSelect: {
      // 单击行时是否选中该行数据
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      querys: [],
      sorter: null,
      quickSearchWord: null,
      quickSearchPlaceholder: '请输入搜索内容',
      quickSearchConfig: null,
      hasSearchPanel: false,
      filters: {},
      pagination: { ...this.pageResult },
      tableMaxHeight: 400,
      showAdvancedSearch: false,
      loading: false,
      columns: [],
      customColumns: [],
      customColumnDialogVisible: false,
      selection: [],
      tablePanelHeight: 0,
      isCardView: this.cardView,
    }
  },
  computed: {
    calDefaultQuerys: function() {
      let calQuerys = []
      let query = {
        group: 'defaultQueryGroup',
        operation: 'EQUAL',
        relation: 'AND',
      }
      this.defaultQuerys.forEach(c => {
        calQuerys.push({ ...query, ...c })
      })
      return calQuerys
    },
    hideTableSearch() {
      const hasToolBar = this.$slots.toolbar && this.$slots.toolbar.length > 0
      const hasQuickSearch =
        this.quickSearchConfig && this.quickSearchConfig.length > 0
      return !this.showAdvancedSearch && !hasToolBar && !hasQuickSearch
    },
    customTableHeightNum() {
      return typeof this.customTableHeight == 'number'
        ? this.customTableHeight
        : Number(this.customTableHeight)
    },
    quickSearchWidthStyle() {
      return { width: `${this.quickSearchWidth}` + 'px' }
    },
  },
  watch: {
    justShowSearch: {
      handler(val) {
        if (val) {
          this.showAdvancedSearch = true
        }
      },
      immediate: true,
    },
    isCardView: function(newVal, oldVal) {
      if (newVal !== oldVal) {
        this.selection = []
        this.$emit('view-change', newVal)
      }
    },
  },
  created() {
    this.initCustomColumns()
    this.$on('advance-search', data => this.advanceSearch(data))
    setTimeout(() => {
      this.quickSearchProps && this.generateQuickSearchConfig()
    }, 100)
  },
  mounted() {
    // 判断是否有高级搜索面板
    this.hasSearchPanel = !!this.$scopedSlots.search
    if (this.isLoadTable) {
      this.load()
    }
    this.calcTableHeight()
    this.$watch('showAdvancedSearch', (n, o) => {
      if (n !== o) {
        if (n) {
          this.quickSearchWord = null
        }
        // 显示或收起搜索面板时，重新计算表格高度
        this.calcTableHeight(300)
      }
    })
    this.$watch('pageResult', (n, o) => {
      if (n !== o) {
        this.pagination = { ...n }
      }
    })
    this.$root.$on('resize', () => {
      this.calcTableHeight(300)
    })
  },
  methods: {
    initCustomColumns() {
      const me = this
      const ary = []
      setTimeout(() => {
        if (!me.$slots || !me.$slots.default || me.$slots.default.length == 0) {
          return
        }
        const count = me.$slots.default.length
        // 从插槽中获取到当前表格的所有列
        me.$slots.default &&
          me.$slots.default.forEach((n, index) => {
            if (n && n.componentOptions) {
              const pd = n.componentOptions.propsData
              // 将当前表格的列放入一个数组
              me.columns.push(pd)
              // 将当前有有prop和label的列放入自定义列表项的数组中
              if (pd.label) {
                ary.push({
                  key: pd.prop || pd.label,
                  value: pd.label,
                  checked:
                    !(pd.hidden === true || pd.hidden === '') ||
                    pd.required === true ||
                    pd.required === '' ||
                    index == count - 1,
                  required:
                    pd.required === true ||
                    pd.required === '' ||
                    index == count - 1,
                  width: pd.width || 'auto',
                })
              }
            }
          })
        me.customColumns = ary
      }, 0)
    },
    handleApplyCustomColumn(columns) {
      this.broadcast('HtTableColumn', 'customColumn', columns)
    },
    quickSearch() {
      // 先删除快速查询的查询条件
      this.clearQueryByGroupName('quick')
      this.clearQueryByGroupName('advance')
      this.quickSearchWord &&
        this.quickSearchConfig.forEach(c => {
          let query = {
            property: c.prop,
            value: this.quickSearchWord.trim(),
            group: 'quick',
            relation: 'OR',
            operation: 'LIKE',
          }
          this.querys.push(query)
        })
      this.load()
    },
    advanceSearch(data) {
      if (this.loading || !this.showAdvancedSearch) {
        return
      }
      this.clearQueryByGroupName('quick')
      this.clearQueryByGroupName('advance')
      data &&
        data.forEach(d => {
          let query = {
            property: d.prop,
            value: d.value,
            group: 'advance',
            relation: d.relation,
            operation: d.operation,
          }
          query.value != null &&
            query.value != undefined &&
            this.querys.push(query)
        })
      this.load()
    },
    // 加载数据
    load(doNotResetPage) {
      this.loading = true
      // 默认重置页码为第一页
      if (!doNotResetPage) {
        this.pagination.page = 1
      }
      let param = {
        pageBean: this.pagination,
        sorter: [],
      }

      if (this.sorter && this.sorter.length > 0) {
        param.sorter = this.sorter
      }
      // 处理默认排序字段。只有当用户没有选择排序字段才使用默认排序
      if (this.defaultSorter.length > 0 && param.sorter.length == 0) {
        param.sorter = [...this.defaultSorter]
      }
      // 处理过滤条件
      this.handleFilters()

      if (this.querys && this.querys.length > 0) {
        param.querys = this.querys
      }

      // 处理查询条件
      if (this.calDefaultQuerys.length > 0) {
        if (!param.querys) {
          param.querys = []
        }
        this.calDefaultQuerys.forEach(item => {
          param.querys.remove(item)
        })
        param.querys = param.querys.concat(this.calDefaultQuerys)
      }

      const me = this
      // 防止外部没有回调，设置10秒后自动取消加载中的状态
      const finalTickCB = setTimeout(function() {
        me.loading = false
        this.selection = []
      }, 10000)

      if (this.nopagination) {
        param.pageBean = {}
      }
      const loadedHandler = () => {
        // 外部已经回调的情况下，取消倒计时
        clearTimeout(finalTickCB)
        me.loading = false
        this.selection = []
        setTimeout(() => {
          me.$refs.quickSearch &&
            me.$refs.quickSearch.$children[0].$el.children[0].focus()
        })
      }

      this.$emit('load', { ...param }, loadedHandler)
      this.$emit('loading', { ...param }, loadedHandler)
    },
    // 通过列属性获取列标签
    getColumnLabelByProp(prop) {
      let label = null
      if (!prop) {
        return label
      }
      this.columns.forEach(c => {
        if (c.prop && c.prop === prop) {
          label = c.label
        }
      })
      return label
    },
    // 构建快速搜索配置项
    generateQuickSearchConfig() {
      let labelAry = []
      if (typeof this.quickSearchProps == 'string') {
        const props = utils.stringSplit(this.quickSearchProps, ',')
        this.quickSearchConfig = []
        props.forEach(prop => {
          const label = this.getColumnLabelByProp(prop)
          if (label) {
            labelAry.push(label)
            this.quickSearchConfig.push({ prop, label })
          }
        })
      }
      if (typeof this.quickSearchProps == 'object') {
        this.quickSearchProps.forEach(prop => {
          if (prop && prop.label) {
            labelAry.push(prop.label)
          }
        })
        this.quickSearchConfig = [...this.quickSearchProps]
      }
      this.quickSearchPlaceholder = `${this.t(
        'ht.common.enter'
      )}${labelAry.join(',')}${this.t('ht.common.toSearch')}`
    },
    // 通过分组名称清除对应查询条件
    clearQueryByGroupName(groupName) {
      // 待删除的查询条件
      let toDelete = []
      this.querys &&
        this.querys.forEach(query => {
          if (query.group == groupName) {
            toDelete.push(query)
          }
        })
      toDelete.forEach(d => {
        this.querys.remove(d)
      })
    },
    handleFilters() {
      this.clearQueryByGroupName('filter')
      // 将过滤条件添加查询参数数组中
      if (this.filters && Object.keys(this.filters).length > 0) {
        Object.keys(this.filters).forEach(k => {
          const filter = this.filters[k]
          let query = {
            property: k,
            value: filter[0],
            group: 'filter',
            relation: 'AND',
          }
          if (filter.length == 1) {
            query.operation = 'EQUAL'
            this.querys.push(query)
          } else if (filter.length > 1) {
            query.operation = 'IN'
            query.value = filter
            this.querys.push(query)
          }
        })
      }
    },
    handleSizeChange(pageSize) {
      this.pagination = { ...this.pagination, pageSize }
      this.load()
      this.$emit('size-change', pageSize)
    },
    handleCurrentChange(page) {
      this.pagination = { ...this.pagination, page }
      // 翻页时不重置页码
      this.load(true)
      this.$emit('current-change', page)
    },
    handleRowClick(row, column, event) {
      if (this.rowClickSelect) {
        if (this.selection.some(s => s === row)) {
          this.selection.remove(row)
        } else {
          this.selection.push(row)
        }
        this.$refs.htTable.toggleRowSelection(row)
      }
      this.$emit('row-click', row, column, event)
    },
    handleTableSelect(selection, row) {
      this.selection = selection
      if (row) {
        this.$emit('select', selection, row)
      } else {
        this.$emit('select-all', selection)
      }
    },
    handleSortChange(column) {
      if (!column.order) {
        this.sorter = null
      } else {
        this.sorter = [
          {
            property: column.prop,
            direction: column.order == 'ascending' ? 'ASC' : 'DESC',
          },
        ]
      }
      this.load()
      this.$emit('sort-change', column)
    },
    handleFilterChange(m) {
      this.filters = { ...this.filters, ...m }
      Object.keys(this.filters).forEach(k => {
        if (!this.filters[k] || this.filters[k].length == 0) {
          delete this.filters[k]
        }
      })
      this.load()
      this.$emit('filter-change', m)
    },
    doLayout() {
      this.$nextTick(() => {
        this.$refs.htTable && this.$refs.htTable.doLayout()
      })
    },
    initTablePanelHeight() {
      this.tablePanelHeight = this.$refs.tablePanel.$el.clientHeight
    },
    calcTableHeight(delay) {
      // 动态计算表格的高度，自适应当前容器
      setTimeout(() => {
        const searchPanelHeight =
          this.$refs.searchPanel && this.$refs.searchPanel.clientHeight
            ? this.$refs.searchPanel.clientHeight
            : 0
        if (this.customTableHeightNum) {
          this.tableMaxHeight =
            this.customTableHeightNum -
            searchPanelHeight -
            (searchPanelHeight > 0 ? 20 : 5)
        } else {
          if (!this.$refs.tablePanel) {
            return
          }
          if (this.tablePanelHeight == 0) {
            this.initTablePanelHeight()
          }
          const toolbarPanelHeight = this.$refs.toolbarPanel
            ? this.$refs.toolbarPanel.clientHeight
            : 0 || 0
          const paginationPanelHeight =
            (this.$refs.paginationPanel &&
              this.$refs.paginationPanel.clientHeight) ||
            0
          const tableHeight =
            this.tablePanelHeight -
            (searchPanelHeight > 0 ? 20 : 5) -
            toolbarPanelHeight -
            searchPanelHeight -
            paginationPanelHeight
          this.tableMaxHeight = tableHeight
        }
      }, delay || 0)
    },
  },
}
</script>
<style lang="scss" scoped>
@import '../../../src/styles/variables.scss';
.ht-table-panel {
  padding: 0px;
  height: 100%;
  overflow: hidden;
}

.ht-table {
  width: 100%;
}

.toolbar-panel__search {
  display: flex;
  justify-content: space-between;
}

.search-container__col {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  flex-direction: row;
  align-items: center;
}

.ht-quick__search {
  margin-bottom: 15px;
  max-height: 32px;
}

.quick-search {
  margin-right: 20px;
}

.quick-search + .el-divider {
  margin-right: 20px;
}

::v-deep .el-input__inner,
::v-deep .el-input-group__append {
  border-radius: 0;
}

.common-tools {
  display: flex;
  justify-content: flex-end;
  margin-left: 20px;

  .el-button-group {
    margin: 0 0 0 16px;
  }

  .el-button {
    padding: 6px;
    border-radius: 0;
  }
}

::v-deep .ht-table .sort-caret.descending {
  bottom: 0px;
}

::v-deep .ht-table .sort-caret.ascending {
  top: -2px;
}

::v-deep .ht-table .caret-wrapper {
  height: 20px;
}

::v-deep .ht-table .el-table__column-filter-trigger {
  line-height: 20px;
}

.pagination-panel {
  padding: 10px 0;
}

.pagination-panel ::v-deep .el-input__inner {
  height: 23px !important;
  line-height: 23px !important;
}

.multiview-switcher {
  width: 59px;
  height: 32px;
  overflow: hidden;
}

.ht-card {
  @include base-scrollbar;
  overflow: auto;

  .ht-card__container {
    &::after {
      content: '';
      display: block;
      clear: both;
    }

    .el-card {
      cursor: pointer;
      float: left;
      margin: 8px;

      ::v-deep .el-card__body {
        padding: 16px;
      }
    }
  }
}
</style>

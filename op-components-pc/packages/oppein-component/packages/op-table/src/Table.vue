<script>
import TableStore from './store'
export default {
  name: 'OpTable',
  props: {
    routeNameId: Boolean,
    tableId: {
      type: String,
      default: ''
    },
    data: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    bottomOffset: {
      type: Number,
      default: 60
    },
    /**
     * 当前table所在的界面出现dom重排后，是否重新计算高度，所传的值是异步响应时间
     * eg: updateToFix: 300，将会在300ms后重新计算高度
     */
    updateToFix: {
      type: Number,
      default: 0
    },
    maxHeight: {
      type: Number,
      default: 0
    },
    treeProps: {
      type: Object,
      default: null
    },
    cellStyle: {
      type: [Function, String],
      default: null
    },
    defaultExpandAll: {
      type: Boolean,
      default: true
    },
    rowKey: {
      type: String,
      default: 'id'
    },
    header: {
      type: Array,
      default: () => []
    },
    onSubmitHeaderConfig: {
      type: Function,
      default: () => {}
    }
  },
  data() {
    const tableStore = new TableStore()
    return {
      // TODO: 目前columnList是通过tableHeader生成，后续增加外部自定义配置
      columnList: [],
      forceRender: true,
      tableStore,
      propsColumnList: []
    }
  },
  computed: {
    _tableId({ tableId, routeNameId }) {
      if (routeNameId && this.$route.name) {
        return this.$route.name + '_' + tableId
      } else {
        return tableId
      }
    },
    identifier() {
      return 'OpTable'
    },
    displayedColumnList({ tableStore, _tableId, columnList }) {
      const columns = tableStore.getDisplayedColumns(_tableId)
      if (columns.length === 0) {
        return columnList.filter((x) => x.init !== false).map((x) => x.prop)
      } else {
        return columns
      }
    }
  },
  watch: {
    // _tableId切换的时候，重新获取displayedColumns
    _tableId() {
      this.setColumnList()
      this.$nextTick(() => {
        if (this.$refs.myTable) {
          this.$refs.myTable.doLayout()
        }
      })
    },
    data() {
      this.$nextTick(() => {
        if (this.$refs.myTable) {
          this.$refs.myTable.doLayout()
        }
      })
    }
  },
  activated() {
    this.handleResize()
  },
  created() {
    // mounted前从sessionStorage中获取displayedColumns
    this.columnList = this.tableStore.getColumns(this._tableId)
  },
  mounted() {
    this.setColumnList()
  },
  methods: {
    setColumnList() {
      const storeColumnList = this.tableStore.getColumns(this._tableId)
      // 初始化propColumnList
      // 1、如果header有值，直接使用header
      // 2、如果header没有值，通过$slots.default获取
      const propColumnList = []
      if (this.header.length > 0) {
        for (let column of this.header) {
          if (column.prop) {
            propColumnList.push({
              label: column.name,
              prop: column.prop,
              fixed: column.fixed || '',
              init: column.init
            })
          }
        }
      } else if (this.$slots.default) {
        // 默认获取$slot的column，但是这里有个问题，拿不到组件的Prop,因为要等待mounted渲染
        for (let column of this.$slots.default) {
          if (!column.data) continue
          const attrs = column.data.attrs
          const propsData = column.componentOptions.propsData
          if (attrs.prop && !propsData.hidden) {
            propColumnList.push({
              label: attrs.label,
              prop: attrs.prop,
              fixed: column.fixed || '',
              init: attrs.init
            })
          }
        }
      }
      this.propsColumnList = propColumnList

      if (this._tableId) {
        // 如果storeColumnList为空，说明是第一次进入页面，初始化
        if (storeColumnList.length === 0) {
          this.columnList = propColumnList
          this.tableStore.updateColmns(this._tableId, this.columnList)
          return
        }
        // 如果storeColumnList和propColumnList不一致，说明有变化，更新storeColumnList
        if (JSON.stringify(storeColumnList) !== JSON.stringify(propColumnList)) {
          let _currentDisplayColumn = this.tableStore.getDisplayedColumns(this._tableId)
          const newColumnList = propColumnList.filter((x) => !storeColumnList.some((y) => x.prop === y.prop))

          /* 更新displayColumnList */
          if (_currentDisplayColumn.length > 0) {
            // 找出_currentDisplayColumn比storeColumnList多的列，根据props删除对应的displayedColumns
            _currentDisplayColumn = _currentDisplayColumn.filter((x) => storeColumnList.every((y) => x === y.prop))
            // 找出propsColumnList比storeColumnList多的列，更新displayedColumns
            const newDisplayColumn = newColumnList.filter((x) => x.init !== false).map((x) => x.prop)
            const newDisplayColumnList = [..._currentDisplayColumn, ...newDisplayColumn]
            this.tableStore.updateDisplayedColumns(this._tableId, newDisplayColumnList)
          }

          /* 更新storeColumnList */
          // 先找出propsColumnList比storeColumnList多的列，更新storeColumnList
          let _columnList = [...storeColumnList, ...newColumnList]
          // 再找出_columnList比propsColumnList多的列，删除storeColumnList
          _columnList = _columnList.filter((x) => propColumnList.some((y) => x.prop === y.prop))
          this.tableStore.updateColmns(this._tableId, _columnList)
          this.columnList = _columnList
          return
        } else {
          this.columnList = storeColumnList
        }
      } else {
        this.columnList = propColumnList
      }
    },
    createColumnVnodes(vnodes) {
      // 如果不设置tableId，默认认为不需要配置displayedColumns
      if (!this.tableId) {
        return vnodes
      }
      // 如果开启initDisplayedColumn功能，需要异步执行el-table的重新计算布局方法
      // setTimeout(() => {
      //   this.$children[0].doLayout()
      // }, 40)
      if (this.displayedColumnList.length === 0 || this.columnList.length === 0) {
        return vnodes
      } else {
        const displayVnodes = []
        const fixLeftVnodes = []
        const fixRightVnodes = []

        // 处理有Props的column
        const _vnodes = [...vnodes]
        this.columnList.forEach((column, index) => {
          const _index = _vnodes.findIndex(
            (vnode) => vnode.data && vnode.data.attrs.prop === column.prop && this.displayedColumnList.some((x) => vnode.data.attrs.prop === x)
          )
          const _vnode = _vnodes[_index]

          if (!_vnode) return
          if (_vnode.data.attrs.fixed) {
            if (_vnode.data.attrs.fixed === 'left') {
              _vnode.data.attrs.key = 'left_' + index
              fixLeftVnodes.push(_vnode)
            } else {
              _vnode.data.attrs.key = 'right_' + index
              fixRightVnodes.push(_vnode)
            }
          } else {
            _vnode.data.attrs.key += index
            displayVnodes.push(_vnode)
          }

          // 找到之后从_vnodes中删除，避免重复查找
          if (_index > -1) {
            _vnodes.splice(_index, 1)
          }
        })

        // 处理没有Props的columns
        const noPropsColumns = []
        // 这里要过滤非vnodes的节点，ssr的时候有可能插入一个text node
        for (let vnode of vnodes) {
          if (!vnode.data) continue
          const attrs = vnode.data.attrs
          if (attrs.prop) continue
          // 处理主要处理操作column，这种column是没有Props的type的，完全自定义展示
          if (attrs.fixed === 'left') {
            fixLeftVnodes.unshift(vnode)
          } else if (attrs.fixed === 'right') {
            fixRightVnodes.push(vnode)
          } else {
            noPropsColumns.push(vnode)
          }
        }
        const AllVnodes = [...fixLeftVnodes, ...noPropsColumns, ...displayVnodes, ...fixRightVnodes]
        return AllVnodes
      }
    },
    submitColumnDisplay(val) {
      // TODO: 这里可以对接接口逻辑
      this.tableStore.updateDisplayedColumns(this._tableId, val)
      this.tableStore.updateColmns(this._tableId, this.columnList)
      if (this.onSubmitHeaderConfig && typeof this.onSubmitHeaderConfig === 'function') {
        this.onSubmitHeaderConfig(val, this.columnList)
      }
      this.forceRender = false
      this.$nextTick(() => {
        this.forceRender = true
      })
    },
    handleResize() {
      this.$nextTick(() => {
        if (this.$refs.myTable) {
          this.$refs.myTable.doLayout()
        }
      })
    }
  },
  render(h) {
    const defaultOptions = {
      elementLoadingText: '拼命加载中',
      elementLoadingSpinner: 'el-icon-loading',
      border: true,
      stripe: true,
      // 后续要增加初始化的时候配置size
      size: 'small',
      data: this.data,
      highlightCurrentRow: true,
      headerRowClassName: 'table-header',
      headerCellClassName: 'table-header-cell',
      rowClassName: 'column-row',
      cellClassName: 'column-cell'
    }
    const attrObj = {
      ref: 'myTable',
      // FIXME: 这里有bug，要把this.$attrs的属性都改成驼峰
      props: {
        ...Object.assign({}, defaultOptions, this.$attrs)
      },
      on: {
        ...this.$listeners
      },
      directives: [
        {
          name: 'loading',
          value: this.loading
        }
      ]
    }
    if (this.cellStyle) {
      attrObj.props.cellStyle = this.cellStyle
    }
    if (this.treeProps) {
      attrObj.props.treeProps = this.treeProps
      attrObj.props.defaultExpandAll = this.defaultExpandAll
      attrObj.props.rowKey = this.rowKey
    }
    if (this.maxHeight) {
      attrObj.props.maxHeight = this.maxHeight
      attrObj.props.heigth = this.maxHeight
    } else {
      attrObj.props.height = '550px'
      const bindingValue = {
        name: 'el-height-adaptive-table',
        value: {
          bottomOffset: this.bottomOffset
        }
      }
      if (this.updateToFix) {
        bindingValue.value.updateToFix = this.updateToFix
      }
      attrObj.directives.push(bindingValue)
    }
    const columnVodeList = this.createColumnVnodes(this.$slots.default)
    if (this.forceRender) {
      return h('el-table', attrObj, columnVodeList)
    } else {
      return h('div')
    }
  }
}
</script>
<style lang="postcss">
.table-header {
  color: rgba(55, 65, 81);
  & &-cell {
    padding: 4px 0;
    background-color: rgba(249, 250, 251);
    font-weight: 600;
  }
}
.column-row .column-cell {
  font-weight: 500;
  padding: 2px 0;
}
.column-row .column-cell .cell {
  white-space: nowrap;
}
</style>

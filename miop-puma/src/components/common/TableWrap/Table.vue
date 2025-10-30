<script>
import TableStore from './store'
import getData from '@/api/tableList.js'
export default {
  props: {
    routeNameId: Boolean,
    tableId: String,
    data: {
      type: Array,
      default: () => [],
    },
    loading: {
      type: Boolean,
      default: false,
    },
    bottomOffset: {
      type: Number,
      default: 60,
    },
    /**
     * 当前table所在的界面出现dom重排后，是否重新计算高度，所传的值是异步响应时间
     * eg: updateToFix: 300，将会在300ms后重新计算高度
     */
    updateToFix: {
      type: Number,
      default: 0,
    },
    maxHeight: {
      type: Number,
      maxHeight: 0,
    },
    treeProps: {
      type: Object,
      default: null,
    },
    cellStyle: {
      type: [Function, String],
      default: null,
    },
    defaultExpandAll: {
      type: Boolean,
      default: true,
    },
    rowKey: {
      type: String,
      default: 'id',
    },
  },
  data() {
    const tableStore = new TableStore()
    return {
      columnList: [],
      displayedColumnList: [],
      forceRender: true,
      tableStore,
      getData,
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
      cellClassName: 'column-cell',
    }
    const attrObj = {
      ref: 'myTable',
      // FIXME: 这里有bug，要把this.$attrs的属性都改成驼峰
      props: {
        ...Object.assign({}, defaultOptions, this.$attrs),
      },
      on: {
        ...this.$listeners,
      },
      directives: [
        {
          name: 'loading',
          value: this.loading,
        },
      ],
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
          bottomOffset: this.bottomOffset,
        },
      }
      if (this.updateToFix) {
        bindingValue.value.updateToFix = this.updateToFix
      }
      attrObj.directives.push(bindingValue)
    }
    const columnVodeList = this.initColumn(this.$slots.default)
    if (this.forceRender) {
      return h('el-table', attrObj, columnVodeList)
    } else {
      return h('div')
    }
  },
  activated() {
    this.handleResize()
  },
  methods: {
    initColumn(vnodes) {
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
        this.columnList.forEach((column, index) => {
          const _vnode = vnodes.find(
            (vnode) =>
              vnode.data.attrs.prop === column.prop && this.displayedColumnList.some((x) => vnode.data.attrs.prop === x)
          )
          if (_vnode) {
            _vnode.data.attrs.key += index
            displayVnodes.push(_vnode)
          }
        })
        const fixLeftVnodes = []
        const fixRightVnodes = []
        const indexVnodes = []
        const selectionVnodes = []
        vnodes.forEach((vnode) => {
          const attrs = vnode.data.attrs
          if (attrs.fixed === 'left') {
            fixLeftVnodes.push(vnode)
          } else if (attrs.fixed === 'right') {
            fixRightVnodes.push(vnode)
          } else if (attrs.type === 'index') {
            indexVnodes.push(vnode)
          } else if (attrs.type === 'selection') {
            selectionVnodes.push(vnode)
          }
        })
        const AllVnodes = [...selectionVnodes, ...fixLeftVnodes, ...indexVnodes, ...displayVnodes, ...fixRightVnodes]
        return AllVnodes
      }
    },
    submitColumnDisplay(val) {
      // TODO: 这里可以对接接口逻辑
      this.displayedColumnList = val
      this.tableStore.updateDisplayedColumns(this._tableId, val)
      this.tableStore.updateColmns(this._tableId, this.columnList)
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
    },
  },
  created() {
    this.displayedColumnList = this.tableStore.getDisplayedColumns(this._tableId)
    this.columnList = this.tableStore.getColumns(this._tableId)
  },
  mounted() {
    // 识别column初始化逻辑的vnode
    if (this.columnList.length === 0) {
      this.$slots.default.forEach((column) => {
        const attrs = column.data?.attrs
        if (column.data && column.data.attrs) {
          this.columnList.push({
            label: attrs.label,
            prop: attrs.prop,
          })
        }
      })
      this.tableStore.updateColmns(this._tableId, this.columnList)
    }

    if (this.displayedColumnList.length === 0) {
      this.displayedColumnList = this.columnList.map((x) => x.prop)
    }
  },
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

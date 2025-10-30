<script lang="ts">
import { computed, defineComponent, h, nextTick, onActivated, onMounted, onUnmounted, ref, useAttrs, watch, withDirectives } from 'vue'
import type { PropType, VNode } from 'vue'
import { ElTable, vLoading } from 'element-plus'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import TableStore, { type ColumnConfig } from './store'

interface ColumnProps {
  label: string
  prop: string
  fixed?: 'left' | 'right'
  init?: boolean // 如果storage没有储存，是否初始化显示
}

export default defineComponent({
  name: 'OpTable',
  props: {
    routeNameId: String,
    tableId: {
      type: String,
      default: '',
    },
    data: {
      type: Array as PropType<any[]>,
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
      default: 0,
    },
    header: {
      type: Array as PropType<ColumnProps[]>,
      default: () => [],
    },
    onSubmitHeaderConfig: {
      type: Function,
      default: () => {},
    },
  },
  setup(props, { slots, expose }) {
    const tableStore = new TableStore()

    const forceRender = ref(true)

    const slotsNodes = slots.default ? slots.default() as VNode[] : []
    const OpColumnVNodes: VNode[] = []
    getAllOpColumnsVNode(slotsNodes, OpColumnVNodes)

    const _tableId = computed(() => {
      if (props.routeNameId) {
        return `${props.routeNameId}_${props.tableId}`
      }
      else {
        return props.tableId
      }
    })

    /* column列表 */
    // 遍历所有slotsNodes以及其children,如果type.name === 'OpColumn'，推入OpColumnVNodes
    function getAllOpColumnsVNode(VNodes: any[], resultVNodes: any[]) {
      for (const VNode of VNodes) {
        if (VNode.type.name === 'OpColumn') {
          resultVNodes.push(VNode)
        }
        else {
          getAllOpColumnsVNode(VNode.children, resultVNodes)
        }
      }
    }

    const columnList = ref<ColumnConfig[]>([])
    const propsColumnList = ref<ColumnConfig[]>([])
    function displayedColumnList() {
      const columns = tableStore.getDisplayedColumns(_tableId.value)
      if (columns.length === 0) {
        return columnList.value.filter(x => x.init !== false).map(x => x.prop)
      }
      else {
        return columns
      }
    }

    function setColumnList() {
      const storeColumnList = tableStore.getColumns(_tableId.value)
      // 初始化propColumnList
      // 1、如果header有值，直接使用header
      // 2、如果header没有值，通过$slots.default获取
      const propColumnList: ColumnConfig[] = []
      if (props.header.length > 0) {
        for (const column of props.header) {
          if (column.prop) {
            propColumnList.push({
              label: column.label,
              prop: column.prop,
              fixed: column.fixed,
              init: column.init,
            })
          }
        }
      }
      else if (OpColumnVNodes) {
        // 默认获取$slot的column，但是这里有个问题，拿不到组件的Prop,因为要等待mounted渲染
        for (const column of OpColumnVNodes as VNode[]) {
          if (!column)
            continue
          const attrs = column.props
          if (attrs && attrs.prop && !attrs.hidden) {
            propColumnList.push({
              label: attrs.label,
              prop: attrs.prop,
              fixed: attrs.fixed,
              init: attrs.init,
            })
          }
        }
      }
      propsColumnList.value = propColumnList

      if (_tableId.value) {
        // 如果storeColumnList为空，说明是第一次进入页面，初始化
        if (storeColumnList.length === 0) {
          columnList.value = propColumnList
          tableStore.updateColumns(_tableId.value, columnList.value)
          return
        }
        // 如果storeColumnList和propColumnList不一致，说明有变化，更新storeColumnList
        if (JSON.stringify(storeColumnList) !== JSON.stringify(propColumnList)) {
          let _currentDisplayColumn = tableStore.getDisplayedColumns(_tableId.value)
          const newColumnList = propColumnList.filter(x => !storeColumnList.some(y => x.prop === y.prop))

          /* 更新displayColumnList */
          if (_currentDisplayColumn.length > 0) {
            // 找出_currentDisplayColumn比storeColumnList多的列，根据props删除对应的displayedColumns
            _currentDisplayColumn = _currentDisplayColumn.filter(x => storeColumnList.every(y => x === y.prop))
            // 找出propsColumnList比storeColumnList多的列，更新displayedColumns
            const newDisplayColumn = newColumnList.filter(x => x.init !== false).map(x => x.prop)
            const newDisplayColumnList = [..._currentDisplayColumn, ...newDisplayColumn]
            tableStore.updateDisplayedColumns(_tableId.value, newDisplayColumnList)
          }

          /* 更新storeColumnList */
          // 先找出propsColumnList比storeColumnList多的列，更新storeColumnList
          let _columnList = [...storeColumnList, ...newColumnList]
          // 再找出_columnList比propsColumnList多的列，删除storeColumnList
          _columnList = _columnList.filter(x => propColumnList.some(y => x.prop === y.prop))
          tableStore.updateColumns(_tableId.value, _columnList)
          columnList.value = _columnList
        }
        else {
          columnList.value = storeColumnList
        }
      }
      else {
        columnList.value = propColumnList
      }
    }

    function createColumnVnodes(vnodes: VNode[]) {
      // 如果不设置tableId，默认认为不需要配置displayedColumns
      if (!props.tableId) {
        return vnodes
      }
      // 如果开启initDisplayedColumn功能，需要异步执行el-table的重新计算布局方法
      // setTimeout(() => {
      //   this.$children[0].doLayout()
      // }, 40)
      if (displayedColumnList().length === 0 || columnList.value.length === 0) {
        return vnodes
      }
      else {
        const displayVnodes: VNode[] = []
        const fixLeftVnodes: VNode[] = []
        const fixRightVnodes: VNode[] = []

        // 处理有Props的column
        const _vnodes: VNode[] = [...vnodes]
        columnList.value.forEach((column, index) => {
          const _index = _vnodes.findIndex(
            vnode => vnode.props && vnode.props.prop === column.prop && displayedColumnList().some(x => vnode.props && vnode.props.prop === x),
          )
          const _vnode = _vnodes[_index]

          if (!_vnode)
            return
          if (_vnode.props?.fixed) {
            if (_vnode.props.fixed === 'left') {
              _vnode.props.key = `left_${index}`
              fixLeftVnodes.push(_vnode)
            }
            else {
              _vnode.props.key = `right_${index}`
              fixRightVnodes.push(_vnode)
            }
          }
          else {
            if (_vnode.props?.key && typeof _vnode.props.key === 'string') {
              _vnode.props.key += String(index)
            }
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
        for (const vnode of vnodes) {
          if (!vnode.props)
            continue
          const attrs = vnode.props
          if (attrs.prop)
            continue
          // 处理主要处理操作column，这种column是没有Props的type的，完全自定义展示
          if (attrs.fixed === 'left') {
            fixLeftVnodes.unshift(vnode)
          }
          else if (attrs.fixed === 'right') {
            fixRightVnodes.push(vnode)
          }
          else {
            noPropsColumns.push(vnode)
          }
        }
        const AllVnodes = [...fixLeftVnodes, ...noPropsColumns, ...displayVnodes, ...fixRightVnodes]
        return AllVnodes
      }
    }

    function submitColumnDisplay(val: string[], list: ColumnConfig[]) {
      // TODO: 这里可以对接接口逻辑
      columnList.value = [...list]
      tableStore.updateDisplayedColumns(_tableId.value, val)
      tableStore.updateColumns(_tableId.value, columnList.value)
      if (props.onSubmitHeaderConfig && typeof props.onSubmitHeaderConfig === 'function') {
        props.onSubmitHeaderConfig(val, columnList)
      }
      forceRender.value = false
      nextTick(() => {
        forceRender.value = true
      })
    }

    /* table相关操作 */
    const elTableRef = ref<any>(null)
    function handleResize() {
      nextTick(() => {
        if (elTableRef.value) {
          (elTableRef.value as any).doLayout()
        }
      })
    }

    // 自适应高度
    const { adaptHeight: tableHeight } = useAdaptHeight(elTableRef, props.bottomOffset)

    watch(_tableId, () => {
      handleResize()
    })

    watch(() => props.data, () => {
      setColumnList()
      handleResize()
    }, {
      deep: true,
    })

    columnList.value = tableStore.getColumns(_tableId.value)

    onActivated(() => {
      handleResize()
    })
    onMounted(() => {
      setColumnList()
    })

    onUnmounted(() => {
      stop()
    })

    expose({
      submitColumnDisplay,
      _tableId,
      displayedColumnList,
      propsColumnList,
      columnList,
      elTableRef,
    })

    return () => {
      const attrs = useAttrs()
      const defaultOptions = {
        elementLoadingText: '拼命加载中',
        elementLoadingSpinner: 'el-icon-loading',
        border: true,
        stripe: true,
        data: props.data,
        highlightCurrentRow: true,
        headerRowClassName: 'table-header',
        headerCellClassName: 'table-header-cell',
        rowClassName: 'column-row',
        cellClassName: 'column-cell',
        class: 'op-table',
      }
      const attrObj: Record<string, any> = {
        ref: elTableRef,
        ...defaultOptions,
        ...attrs,
      }
      if (props.maxHeight) {
        attrObj.maxHeight = props.maxHeight
        attrObj.height = props.maxHeight
      }
      else {
        attrObj.height = tableHeight.value || '500px'
      }
      // TODO: 这里如果是传入header，要自动生成elTableColumn
      if (OpColumnVNodes) {
        const columnVNodeList = createColumnVnodes(OpColumnVNodes as VNode[])
        if (forceRender.value) {
          return withDirectives(h(ElTable, attrObj, {
            default: () => columnVNodeList,
          }), [[vLoading, props.loading]])
        }
      }
      else {
        return h('div')
      }
    }
  },
})
</script>

<style lang="postcss">
.op-table {
  border-radius: 6px;
  .table-header {
    color: rgba(55, 65, 81);
    .table-header-cell {
      padding: 10px 0;
      background-color: #fafafc!important;
      font-weight: 600;
    }
  }
  .column-row .column-cell {
    padding: 2px 0;
  }
  .column-row .column-cell .cell {
    white-space: nowrap;
  }
  .el-table-column--selection .cell {
    justify-content: center;
    margin-left: -2px;
  }
}
</style>

import type { Ref } from 'vue-demi'
import { onMounted, ref } from 'vue-demi'

interface HasKey {
  [key: string]: string | number
}

export function useTableSelection<T extends HasKey>(tableRef: Ref<any>, rowKey?: string) {
  // 获取el-table的vnode
  const elTableRef = ref()

  onMounted(() => {
    if (tableRef.value.elTableRef) {
      elTableRef.value = tableRef.value.elTableRef
    }
    else {
      elTableRef.value = tableRef.value
    }
    if (rowKey) {
      elTableRef.value.$.props.rowKey = rowKey
      elTableRef.value.$forceUpdate()
    }
  })

  // selection逻辑
  const selection: Ref<T[]> = ref([])

  function handleSelectionChange(newSelection: T[]) {
    selection.value = newSelection
  }

  function handleRowClick(row: T) {
    const index = selection.value.findIndex(item => (item[rowKey || 'id'] === row[rowKey || 'id']) || (item === row))
    if (index > -1) {
      elTableRef.value.toggleRowSelection(row, false)
    }
    else {
      elTableRef.value.toggleRowSelection(row, true)
    }
  }

  function updateRowSelection(row: T) {
    const rows: T[] = elTableRef.value.getSelectionRows()
    const _row = rows.find(item => (item[rowKey || 'id'] === row[rowKey || 'id']) || (item === row))
    if (!_row) {
      return
    }
    handleRowClick(_row)
  }

  function initSelection(list?: T[]) {
    if (list && selection.value.length === 0) {
      selection.value = list
      for (const item of selection.value) {
        elTableRef.value.toggleRowSelection(item, true)
      }
    }
  }

  return {
    selection,
    handleSelectionChange,
    handleRowClick,
    initSelection,
    updateRowSelection,
  }
}

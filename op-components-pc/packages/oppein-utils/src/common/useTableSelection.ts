import { Ref, ref } from '@vue/composition-api'

/**
 * el-table表格使用checkBox代替原生select时使用
 * @param keyName
 * @param type
 * @returns
 */
export function useTableSelection<TableData>(keyName: keyof TableData, type: 'single' | 'multiple') {
  const selectedList: Ref<TableData[]> = ref([])
  const isSelected = (row: TableData) => {
    return selectedList.value.some((s) => s[keyName] === row[keyName])
  }
  const checkboxChange = (row: TableData) => {
    if (type === 'single') {
      selectedList.value = [row]
    } else {
      const index = selectedList.value.findIndex((s) => s[keyName] === row[keyName])
      if (index > -1) {
        selectedList.value.splice(index, 1)
      } else {
        selectedList.value.push(row)
      }
    }
  }
  return {
    selectedList,
    isSelected,
    checkboxChange
  }
}

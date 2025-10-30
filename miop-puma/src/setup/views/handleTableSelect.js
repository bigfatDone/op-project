import { ref, watch, nextTick } from 'vue'
export default function tableSelectSetupFactory(tableData) {
  // 获取已经选择的app
  const selectData = ref([])
  const selectTable = ref(null)
  const defaultSelectData = ref([])

  const setSeletedData = (list) => {
    if (list) {
      selectData.value = list
      defaultSelectData.value = JSON.parse(JSON.stringify(list))
    }
  }
  // table选择逻辑
  const handleSelect = (selection) => {
    const ids = selectData.value.map((item) => item.id || item)
    for (let val of selection) {
      // selection中有selectData没有的，直接push
      if (!ids.includes(val.id)) {
        selectData.value.push(val)
      }
    }
    // _unSelectList中有selectData的，删除
    tableData.value.forEach((item) => {
      if (!selection.some((x) => x.id === item.id) && ids.includes(item.id)) {
        const _index = selectData.value.findIndex((x) => x.id === item.id)
        selectData.value.splice(_index, 1)
      }
    })
  }
  watch([selectData, tableData], ([seletedList, list]) => {
    nextTick(() => {
      const ids = (seletedList || []).map((item) => item.id || item)
      for (let item of list) {
        if (ids.includes(item.id)) {
          selectTable.value.$children[0].toggleRowSelection(item, true)
        }
      }
    })
  })
  return {
    selectTable,
    defaultSelectData,
    selectData,

    handleSelect,
    setSeletedData,
  }
}

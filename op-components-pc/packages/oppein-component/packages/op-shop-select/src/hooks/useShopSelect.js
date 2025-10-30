import { ref, computed, toRefs, nextTick, watch } from 'vue-demi'
import { getShopPageList, getShopVirtualList } from '../../../request-server/api/uc'
import useVModel from '@/hooks/useVModel'
import useModal from '@/hooks/useModal'
export function getMarketUserData(props) {
  const loading = ref(false)
  const tableData = ref([])
  const total = ref(0)
  const params = ref({
    pageNo: 1,
    pageSize: 20
  })

  // 处理请求参数
  const buildObject = (arr) => {
    const obj = {}
    for (let i = 0; i < arr.length; i++) {
      const { key, value } = arr[i]
      obj[key] = value
    }
    return obj
  }

  // 初始化请求参数
  const initParams = (str) => {
    if (props.defaultSearchConfig && props.defaultSearchConfig.formItem && props.defaultSearchConfig.formItem.length) {
      let defaultSearchConfig = props.defaultSearchConfig
      if (str == 'clear') {
        defaultSearchConfig.formItem.map((item) => {
          if (item.type) {
            return (item.value = null)
          }
        })
      }
      let paramsObj = buildObject(defaultSearchConfig.formItem)
      params.value = Object.assign(params.value, paramsObj)
      params.value.pageNo = 1
    }
  }

  // 搜索(str == 'clear')重置
  const onSearch = (str) => {
    initParams(str)
    getMarketUser(params.value, props.isVirtual)
  }

  const getMarketUser = function (paramsVal, isVirtual) {
    return new Promise((resolve, reject) => {
      try {
        loading.value = true
        let res = null
        if (isVirtual) {
          getShopVirtualList(paramsVal).then((res) => {
            if (res.status && res.data && Array.isArray(res.data.records)) {
              resolve(res.data)
              const record = res.data.records || []
              total.value = res.data.total || 0
              loading.value = false
              tableData.value = record
            } else {
              loading.value = false
            }
          })
        } else {
          getShopPageList(paramsVal).then((res) => {
            if (res.status && res.data && Array.isArray(res.data.records)) {
              const record = res.data.records || []
              total.value = res.data.total || 0
              loading.value = false
              tableData.value = record
            } else {
              loading.value = false
            }
          })
        }
      } catch (err) {
        console.log(err, '获取门店失败')
      }
    })
  }
  return {
    loading,
    tableData,
    total,

    params,

    initParams,
    onSearch,
    getMarketUser
  }
}

export function variablesAndMethodsCollect(emit, props) {
  const currentVal = ref([])
  const selected = ref([])

  const singleValue = ref('')
  const searchConfig = ref(null)
  const multipleTable = ref(null)

  const { visible, close, open } = useModal(props)
  const { value } = toRefs(props)
  const [internalValue, setInnerValue] = useVModel(value, [], () => {}, 'change')

  /**
   * methods
   */
  // 移除tag
  const removeSelected = (item, index) => {
    currentVal.value.splice(index, 1)
    // emit('change', currentVal.value)
    // emit('input', currentVal.value)
    setInnerValue(currentVal.value)
  }

  // table点击行
  const rowClick = (row) => {
    multipleTable.value.toggleRowSelection(row)
  }

  // 已选择的tag移除
  const removeDialogSelected = (item, index) => {
    multipleTable.value.selection.splice(index, 1)
    selected.value = multipleTable.value.selection
  }

  // 当前行点击
  const handleCurrent = (val) => {
    if (val && !props.multiple) {
      singleValue.value = val
      selected.value = [val]
    }
  }

  // table多选
  const handleSelectionChange = (val) => {
    if (props.multiple) {
      selected.value = val
    }
  }

  // 确定保存
  const submit = () => {
    // emit('change', selected.value)
    // emit('input', selected.value)
    setInnerValue(selected.value)
    currentVal.value = selected.value
    close()
  }

  return {
    currentVal,
    selected,
    singleValue,
    searchConfig,
    multipleTable,
    visible,

    removeSelected,
    close,
    submit,
    rowClick,
    removeDialogSelected,
    handleCurrent,
    handleSelectionChange,
    open
  }
}

import { ref, computed, toRefs } from 'vue-demi'
import { getMarketSearch } from '../../../request-server/api/uc'
import useVModel from '@/hooks/useVModel'
import useModal from '@/hooks/useModal'
export function getMarketUserData(props) {
  const loading = ref(false)
  const tableData = ref([])
  const total = ref(0)
  // const refreshing = ref(false)
  // const finished = ref(false)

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
    getMarketUser(params.value)
  }

  const getMarketUser = function (paramsVal) {
    return new Promise((resolve, reject) => {
      try {
        loading.value = true
        getMarketSearch(paramsVal).then((res) => {
          if (res.status && res.data && Array.isArray(res.data.records)) {
            resolve(res.data)
            loading.value = false
            tableData.value = res.data.records
            total.value = res.data.total
          }
        })
      } catch (error) {
        console.log(error, '获取数据失败')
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
  const { visible, close, open } = useModal(props)
  const currentVal = ref([])
  const selected = ref([])
  const params = ref({
    pageNo: 1,
    pageSize: 20
  })
  const singleValue = ref('')
  const searchConfig = ref(null)
  const multipleTable = ref(null)

  const { value } = toRefs(props)
  const [internalValue, setInnerValue] = useVModel(value, [], () => {}, 'change')

  /**
   * methods
   */
  // 移除tag
  const removeSelected = (item, index) => {
    currentVal.value.splice(index, 1)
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
    currentVal.value = selected.value
    setInnerValue(selected.value)
    console.log(selected)
    close()
  }

  return {
    currentVal,
    selected,

    params,
    singleValue,
    searchConfig,
    visible,
    multipleTable,

    removeSelected,

    rowClick,
    removeDialogSelected,
    handleCurrent,
    handleSelectionChange,
    close,
    submit,
    open
  }
}

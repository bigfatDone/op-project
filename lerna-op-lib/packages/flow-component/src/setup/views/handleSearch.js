import { ref, reactive } from 'vue-demi'

export default function handleSearch(searchParams, api) {
  const params = reactive(
    Object.assign({ pageNo: 1, pageSize: 20, orderDescs: [{ col: 'DEPLOY_TIME_', desc: true }] }, searchParams)
  )
  const tableData = ref([])
  const loading = ref(false)
  const total = ref(0)
  const pageFind = async () => {
    loading.value = true
    try {
      let res
      if (api.type && api.handle && api.type === 'async') {
        const _api = api.handle()
        res = await _api({ ...params })
      } else {
        res = await api({ ...params })
      }
      loading.value = false
      tableData.value = res.records || []
      total.value = res.total && Number(res.total)
    } catch (error) {
      loading.value = false
    }
    return tableData.value
  }
  const search = () => {
    params.pageNo = 1
    pageFind()
  }

  const handleCurrentChange = val => {
    params.pageNo = val
    pageFind()
  }

  const handleSizeChange = val => {
    params.pageNo = 1
    params.pageSize = val
    pageFind()
  }

  return {
    params,
    tableData,
    loading,
    total,

    pageFind,
    search,
    handleCurrentChange,
    handleSizeChange,
  }
}

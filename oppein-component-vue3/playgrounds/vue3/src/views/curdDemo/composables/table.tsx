import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchCurdDemoRecords } from '../api'

export function useCurdDemoTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}curdDemoTable`
  const header = ref([
    {
      type: 'selection',
    },
    {
      prop: 'name',
      label: '描述',
    },
    {
      prop: 'appCode',
      label: 'AppCode',
      width: 120,
    },
    {
      prop: 'status',
      label: '状态',
      width: 150,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      type: 'date',
      width: 150,
    },
  ])

  const data = ref<any[]>([])

  // 搜索
  const advanceParams = ref<AdvanceParams>()
  const pagination = reactive({
    pageNo: 1,
    pageSize: 20,
  })
  const total = ref(0)
  const loading = ref(false)

  // 搜索
  function handleParams() {
    return {
      ...unref(advanceParams),
      ...unref(pagination),
    }
  }
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await fetchCurdDemoRecords(params).finally(() => {
      loading.value = false
    })
    if (res.status) {
      data.value = res.data.records
      total.value = res.data.total
    }
  }
  async function search(params: AdvanceParams) {
    advanceParams.value = params
    await getRecords()
  }

  async function paginationSearch(currentPage: number, pageSize: number) {
    pagination.pageNo = currentPage
    pagination.pageSize = pageSize
    await getRecords()
  }

  return {
    header,
    data,
    tableId,

    pagination,
    total,
    loading,
    search,
    paginationSearch,
  }
}

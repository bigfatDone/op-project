import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchStoreStoreFormConfigRecords } from '../api'

export function useStoreStoreFormConfigTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_StoreStoreFormConfigTable`
  const header = ref([
    {
      label: '表单类型',
      property: 'formTypeName',
      width: 100,
    },
    {
      label: '所属事业部',
      property: 'belongMarketClassifyName',
      width: 380,
    },
    {
      label: '更新人',
      property: 'updateByName',
      width: 220,
    },
    {
      label: '更新时间',
      property: 'createDate',
      width: 220,
      type: 'date',
    },
    {
      label: '创建人',
      property: 'createByName',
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

  function resetParams() {
    const _params = handleParams()
    const _options: any = {}
    if (_params && _params.queryCriterias && Array.isArray(_params.queryCriterias)) {
      _params.queryCriterias.forEach((item) => {
        _options[item.property] = item.value
      })
    }

    return {
      ..._options,
      pageNo: _params.pageNo,
      pageSize: _params.pageSize,
    }
  }

  async function getRecords() {
    loading.value = true
    const params = resetParams()
    // const params = getSimpleParams()
    const res = await fetchStoreStoreFormConfigRecords(params).finally(() => {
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

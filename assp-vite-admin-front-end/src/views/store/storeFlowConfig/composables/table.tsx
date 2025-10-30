import { reactive, ref, unref } from 'vue'
import type { AdvanceParams } from '@oppein/vue-component-plus'
import { useRoute } from 'vue-router'
import { fetchStoreStoreFlowConfigRecords } from '../api'

export function useStoreStoreFlowConfigTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_StoreStoreFlowConfigTable`
  const header = ref([
    {
      label: '所属营销线',
      property: 'belongMarketClassify',
      width: 200,
    },
    {
      label: '流程类型',
      property: 'processTypeName',
      width: 180,
    },
    {
      label: '最新版本号',
      property: 'newestVersion',
      width: 200,
    },
    {
      label: '更新人',
      property: 'createByName',
      width: 120,
    },
    {
      label: '更新时间',
      property: 'updateDate',
      width: 180,
      type: 'date',
    },
    {
      label: '创建人',
      property: 'updateByName',
      width: 120,
    },
    {
      label: '创建时间',
      property: 'createDate',
      type: 'date',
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
    const res = await fetchStoreStoreFlowConfigRecords(params).finally(() => {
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

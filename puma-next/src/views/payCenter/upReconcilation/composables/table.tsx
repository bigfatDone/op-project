import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterUpReconcilationRecords } from '../api'

export function usePayCenterUpReconcilationTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterUpReconcilationTable`
  const header = ref([
    {
      prop: 'date',
      label: '对账日期',
      width: 140,
    },
    {
      prop: 'paymentNum',
      label: '支付平台账单数',
      width: 140,
    },
    {
      prop: 'upNum',
      label: '银联账单数',
      width: 140,
    },
    {
      prop: 'paymentAmount',
      label: '支付平台总金额',
      width: 140,
    },
    {
      prop: 'upAmount',
      label: '银联总金额',
      width: 140,
    },
    {
      prop: 'remark',
      label: '备注',
      minWidth: 140,
    },

    {
      prop: 'statusName',
      label: '对账结果名称',
      valueProperty: 'status',
      width: 140,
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
    const res = await fetchPayCenterUpReconcilationRecords(params).finally(() => {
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

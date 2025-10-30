import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterMerchantConfigRecords } from '../api'

export function usePayCenterMerchantConfigTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterMerchantConfigTable`
  const header = ref([
    {
      prop: 'merchantNo',
      label: '渠道商分配的商户ID',
      width: 140,
    },
    {
      prop: 'name',
      label: '商户名称',
      width: 140,
    },
    {
      prop: 'configParams',
      label: '参数',
      minWidth: 140,
    },
    {
      prop: 'bankNo',
      label: '银行卡号',
      width: 140,
    },
    {
      prop: 'bankName',
      label: '所属银行',
      width: 140,
    },
    {
      prop: 'bankBranchName',
      label: '所属支行',
      width: 140,
    },
    {
      prop: 'orgId',
      label: '经销商组织id',
      width: 140,
    },
    {
      prop: 'merchantTypeName',
      label: '商户类型名称',
      valueProperty: 'merchantType',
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
    const res = await fetchPayCenterMerchantConfigRecords(params).finally(() => {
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

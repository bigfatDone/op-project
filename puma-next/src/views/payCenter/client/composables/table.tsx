import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterClientRecords } from '../api'

export function usePayCenterClientTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterClientTable`
  const header = ref([
    {
      type: 'index',
      label: '序号',
      width: 60,
    },
    {
      prop: 'serviceName',
      label: '应用名称',
      width: 140,
    },
    {
      prop: 'notifyWayName',
      label: '通知方式名称',
      valueProperty: 'notifyWay',
      width: 140,
    },
    {
      prop: 'secret',
      label: '通信加密秘钥',
      minWidth: 140,
    },
    {
      prop: 'payNotifyUrl',
      label: '默认支付回调地址',
      width: 140,
    },
    {
      prop: 'refundNotifyUrl',
      label: '默认退款回调地址',
      width: 140,
    },
    {
      prop: 'spPayNotifyUrl',
      label: '商户支付回调地址',
      width: 140,
    },
    {
      prop: 'spRefundNotifyUrl',
      label: '商户退款回调地址',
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
    const res = await fetchPayCenterClientRecords(params).finally(() => {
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

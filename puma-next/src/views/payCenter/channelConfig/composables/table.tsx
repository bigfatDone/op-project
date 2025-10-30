import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPaymentChannelConfigRecords } from '../api'

export function usePaymentChannelConfigTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PaymentChannelConfigTable`
  const header = ref([
    {
      type: 'index',
      width: 60,
    },
    {
      prop: 'channelTypeName',
      label: '渠道类型',
      width: 140,
    },
    {
      prop: 'appCode',
      label: '应用编码',
      width: 140,
    },
    {
      prop: 'subAppCode',
      label: '子应用编码',
      width: 140,
    },
    {
      prop: 'extendParams',
      label: '渠道额外配置参数',
      width: 140,
    },
    {
      prop: 'merchantId',
      label: '支付渠道默认配置商户id',
      width: 140,
    },
    {
      prop: 'statusName',
      label: '渠道状态',
      width: 140,
    },
    {
      prop: 'remark',
      label: '备注',
      width: 140,
    },
    {
      prop: 'validTimes',
      label: '订单有效时长(秒)',
      width: 140,
    },
    {
      prop: 'orgId',
      label: '关联经销商ID',
      width: 140,
    },
    {
      prop: 'brandCode',
      label: '品牌编码',
      width: 140,
    },
    {
      prop: 'categoryCode',
      label: '品类编码',
      width: 140,
    },
    {
      prop: 'subMchid',
      label: '子商户号',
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
    const res = await fetchPaymentChannelConfigRecords(params).finally(() => {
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

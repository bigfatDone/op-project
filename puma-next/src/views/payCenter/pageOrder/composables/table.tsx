import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterUnionPayOrderRecords } from '../api'

export function usePayCenterUnionPayOrderTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterUnionPayOrderTable`
  const header = ref([
    {
      prop: 'orderNo',
      label: '支付中心订单编码',
      width: 140,
    },
    {
      prop: 'serviceName',
      label: '订单来源服务名称',
      width: 140,
    },
    {
      prop: 'appCode',
      label: '应用编码：交易发起应用应用编码',
      width: 140,
    },
    {
      prop: 'subAppCode',
      label: '子应用编码：交易发起子应用应用编码',
      width: 140,
    },
    {
      prop: 'orgId',
      label: '经销商ID',
      width: 140,
    },
    {
      prop: 'businessOrderNo',
      label: '业务订单号',
      width: 140,
    },
    {
      prop: 'orderDesc',
      label: '订单描述信息',
      width: 140,
    },
    {
      prop: 'amount',
      label: '订单总金额',
      width: 140,
    },
    {
      prop: 'remark',
      label: '分账详情',
      width: 140,
    },
    {
      prop: 'payWayName',
      label: '交易方式',
      width: 140,
    },
    {
      prop: 'payChannelName',
      label: '交易渠道名称',
      valueProperty: 'payChannel',
      width: 140,
    },
    {
      prop: 'statusName',
      label: '订单状态名称',
      valueProperty: 'status',
      width: 140,
    },
    {
      prop: 'payTime',
      label: '支付时间（时间戳-精确到毫秒）',
      width: 140,
      type: 'date',
    },
    {
      prop: 'unionPaySerialNumber',
      label: '银联流水号',
      width: 140,
    },
    {
      prop: 'payChannelSerialNumber',
      label: '交易渠道流水号',
      width: 140,
    },
    {
      prop: 'payBankCardNo',
      label: '支付银行卡号',
      width: 140,
    },
    {
      prop: 'userName',
      label: '下单用户名称',
      width: 140,
    },
    {
      prop: 'userContact',
      label: '下单用户联系方式',
      width: 140,
    },
    {
      prop: 'settleBankCardNo',
      label: '结算银行卡号',
      width: 140,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 140,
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
  async function getRecords() {
    loading.value = true
    const params = handleParams()
    const res = await fetchPayCenterUnionPayOrderRecords(params).finally(() => {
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

export function useDetailTable() {
  const header = ref([
    {
      type: 'index',
      label: '序号',
      width: 80,
    },
    {
      prop: 'subMerchantNo',
      label: '子商户号',
    },
    {
      prop: 'amount',
      label: '分账金额',
      width: 160,
      template: (h: any, props: any) => {
        let value = (props.row.amount / 100).toFixed(2)
        return h('span', value)
      },
    },
    {
      prop: 'subOrderDesc',
      label: '分账订单描述',
    },
    {
      prop: 'settleMerchantNo',
      label: '结算商户号',
    },
    {
      prop: 'settleBankCardNo',
      label: '结算银行卡号',
    },
  ])

  const data = ref<any[]>([])

  return {
    header,
    data,
  }
}

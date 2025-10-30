import type { AdvanceParams, SelectOptions } from '@oppein/vue-component-plus'
import dayjs from 'dayjs'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterBpmReconcilationRecords } from '../api'
import { getLabelInOptions } from '/@/utils/index'

export function usePayCenterBpmReconcilationTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterBpmReconcilationTable`
  const header = ref([
    {
      type: 'index',
      label: '序号',
      width: 80,
    },
    {
      prop: 'id',
      label: '订单id',
      minWidth: 140,
    },
    {
      prop: 'statusName',
      label: '对账结果',
      valueProperty: 'status',
      width: 140,
    },
    {
      prop: 'paymentTotalAmount',
      label: '支付平台总金额',
      width: 140,
    },
    {
      prop: 'bpmTotalAmount',
      label: 'bpm总金额',
      width: 140,
    },
    {
      prop: 'paymentNum',
      label: '支付平台总笔数',
      width: 140,
    },
    {
      prop: 'bpmNum',
      label: 'bpm总笔数',
      width: 140,
    },
    {
      prop: 'date',
      label: '账单的日期',
      width: 140,
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 140,
      template: (h: any, props: any) => {
        let value = dayjs(props.row.createDt).format('YYYY-MM-DD HH:mm:ss')
        return h('span', value)
      },
    },
    {
      prop: 'typeName',
      label: '对账类型名称',
      valueProperty: 'type',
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
    const res = await fetchPayCenterBpmReconcilationRecords(params).finally(() => {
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
  const failTypeList = ref<SelectOptions>([
    { value: 1, label: '交易金额不匹配' },
    { value: 2, label: '交易状态不匹配' },
    { value: 3, label: '未有对应的转账订单' },
    { value: 4, label: '未有对应的bpm流程' },
  ])
  const flowStatusList = ref<SelectOptions>([
    { value: 0, label: '草稿' },
    { value: 1, label: '审批中' },
    { value: 2, label: '审批通过' },
    { value: 3, label: '驳回' },
  ])
  const k3StatusList = ref<SelectOptions>([
    { value: 0, label: '未处理' },
    { value: 1, label: '处理中' },
    { value: 2, label: '失败' },
    { value: 3, label: '成功' },
  ])
  const settleStatusList = ref<SelectOptions>([
    { value: 0, label: '成功' },
    { value: 1, label: '未处理' },
    { value: 2, label: '未处理' },
    { value: 3, label: '未处理' },
  ])
  const header = ref([
    {
      type: 'index',
      label: '序号',
      width: 80,
    },
    {
      prop: 'typeName',
      label: '对账类型',
    },
    {
      prop: 'failType',
      label: '失败类型',
      width: 160,
      template: (h: any, props: any) => {
        let value = getLabelInOptions(props.row.failType, failTypeList.value)
        return h('span', value)
      },
    },
    {
      prop: 'orderId',
      label: '转账订单id',
    },
    {
      prop: 'businessOrderNo',
      label: '业务订单号',
    },
    {
      prop: 'processId',
      label: '流程id',
    },
    {
      prop: 'transferStatusName',
      label: '转账状态',
    },
    {
      prop: 'flowStatus',
      label: '流程状态',
      template: (h: any, props: any) => {
        let value = getLabelInOptions(props.row.flowStatus, flowStatusList.value)
        return h('span', value)
      },
    },
    {
      prop: 'k3Status',
      label: 'k3状态',
      template: (h: any, props: any) => {
        let value = getLabelInOptions(props.row.k3Status, k3StatusList.value)
        return h('span', value)
      },
    },
    {
      prop: 'settlementState',
      label: '结算状态',
      template: (h: any, props: any) => {
        let value = getLabelInOptions(props.row.settlementState, settleStatusList.value)
        return h('span', value)
      },
    },
    {
      prop: 'compensateTypeName',
      label: '补偿方式',
    },
    {
      prop: 'remark',
      label: '备注',
    },
    {
      prop: 'createDt',
      label: '创建时间',
      template: (h: any, props: any) => {
        let value = dayjs(props.row.createDt).format('YYYY-MM-DD HH:mm:ss')
        return h('span', value)
      },
    },
  ])

  const data = ref<any[]>([])

  return {
    header,
    data,
  }
}

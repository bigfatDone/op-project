import type { AdvanceParams } from '@oppein/vue-component-plus'
import { reactive, ref, unref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchPayCenterTransferOrderRecords } from '../api'

export function usePayCenterTransferOrderTable() {
  const route = useRoute()
  const tableId = `${String(route.name)}_PayCenterTransferOrderTable`
  const header = ref([
    {
      prop: 'id',
      label: '订单id',
      width: 140,
    },
    {
      prop: 'billType',
      label: '流程类型',
      width: 140,
    },
    {
      prop: 'processId',
      label: 'bpm流程单据id',
      width: 140,
    },
    {
      prop: 'no',
      label: 'bpm流程明细行号',
      width: 140,
    },
    {
      prop: 'applyId',
      label: 'bpm发起id',
      width: 140,
    },
    {
      prop: 'billNo',
      label: '流程单据编码',
      width: 140,
    },
    {
      prop: 'amount',
      label: '金额（单位分）',
      width: 140,
    },
    {
      prop: 'status',
      label: '支付状态',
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
      prop: 'serviceName',
      label: '订单来源服务名称',
      width: 140,
    },
    {
      prop: 'orderNo',
      label: '订单编号',
      width: 140,
    },
    {
      prop: 'channelId',
      label: '所选渠道ID',
      width: 140,
    },
    {
      prop: 'businessOrderNo',
      label: '业务订单号',
      width: 140,
    },
    {
      prop: 'description',
      label: '转账描述信息',
      width: 140,
    },
    {
      prop: 'expireDt',
      label: '订单失效时间',
      width: 140,
      type: 'date',
    },
    {
      prop: 'successDt',
      label: '转账成功时间',
      width: 140,
      type: 'date',
    },
    {
      prop: 'orgId',
      label: '经销商id',
      width: 140,
    },
    {
      prop: 'storeCode',
      label: '客户编码K3客户编码)',
      width: 140,
    },
    {
      prop: 'storeName',
      label: '客户名称(K3客户名称)',
      width: 140,
    },
    {
      prop: 'profitOrgCode',
      label: '承担/收益部门组织编码(K3库存组织编码)',
      width: 140,
    },
    {
      prop: 'profitOrgName',
      label: '承担/收益部门组织名称(K3库存组织名称）',
      width: 140,
    },
    {
      prop: 'profitDepartCode',
      label: '承担/收益部门编码(K3部门编码)',
      width: 140,
    },
    {
      prop: 'profitDepartName',
      label: '承担/收益部门名称(K3部门名称)',
      width: 140,
    },
    {
      prop: 'storeOrgCode',
      label: '客户所属营销线编码(K3库存组织编码)',
      width: 140,
    },
    {
      prop: 'storeOrgId',
      label: '客户所属营销线id(K3库存组织id)',
      width: 140,
    },
    {
      prop: 'storeOrgName',
      label: '客户所属营销线名称(K3库存组织名称)',
      width: 140,
    },
    {
      prop: 'applyDetails',
      label: '明细详情',
      width: 140,
    },
    {
      prop: 'k3BalanceBefore',
      label: '前置k3账户余额',
      width: 140,
    },
    {
      prop: 'k3BalanceAfter',
      label: '后置k3账户余额',
      width: 140,
    },
    {
      prop: 'comment',
      label: 'bpm通用摘要',
      width: 140,
    },
    {
      prop: 'applyPersonNo',
      label: '经办人(OA工号)',
      width: 140,
    },
    {
      prop: 'applyPersonName',
      label: '经办人（OA姓名）',
      width: 140,
    },
    {
      prop: 'applyDeptCode',
      label: '经办部门编码(OA部门编码)',
      width: 140,
    },
    {
      prop: 'applyDeptName',
      label: '经办部门名称(OA部门名称)',
      width: 140,
    },
    {
      prop: 'deptApproveNo',
      label: '部门审核人(OA工号',
      width: 140,
    },
    {
      prop: 'deptApproveName',
      label: '部门审核人（OA姓名)',
      width: 140,
    },
    {
      prop: 'accPersonNo',
      label: '财务审核人工号',
      width: 140,
    },
    {
      prop: 'accPersonName',
      label: '财务审核人名称',
      width: 140,
    },
    {
      prop: 'materielCode',
      label: '费用K3物料编码',
      width: 140,
    },
    {
      prop: 'materielName',
      label: '费用K3物料名称',
      width: 140,
    },
    {
      prop: 'applyDate',
      label: '业务日期',
      width: 140,
      type: 'date',
    },
    {
      prop: 'originalAmount',
      label: '原始金额',
      width: 140,
    },
    {
      prop: 'k3BillNo',
      label: 'k3单据号',
      width: 140,
    },
    {
      prop: 'settlementNo',
      label: '结算流水号',
      width: 140,
    },
    {
      prop: 'settlementTime',
      label: '结算时间',
      width: 140,
      type: 'date',
    },
    {
      prop: 'k3RespTime',
      label: 'k3同步时间',
      width: 140,
      type: 'date',
    },
    {
      prop: 'createDt',
      label: '创建时间',
      width: 140,
      type: 'date',
    },
    {
      prop: 'orgBelongMarketClassify',
      label: '客户所属事业线（UC顶级线别）',
      width: 140,
    },
    {
      prop: 'belongMarketClassify',
      label: '业务所属事业部',
      width: 140,
    },
    {
      prop: 'belongMarketClassifyName',
      label: '业务所属事业部名称',
      width: 140,
    },
    {
      prop: 'orgNo',
      label: '商场组织编码',
      width: 140,
    },
    {
      prop: 'orgName',
      label: '商场名称',
      width: 140,
    },
    {
      prop: 'businessType',
      label: '业务类型',
      width: 140,
    },
    {
      prop: 'businessName',
      label: '业务名称',
      width: 140,
    },
    {
      prop: 'failMsg',
      label: '失败原因',
      width: 140,
    },
    {
      prop: 'bpmStatusName',
      label: 'BPM同步状态',
      valueProperty: 'bpmStatus',
      width: 140,
    },
    {
      prop: 'xpayStatusName',
      label: '结算中心对接状态名称',
      valueProperty: 'xpayStatus',
      width: 140,
    },
    {
      prop: 'k3StatusName',
      label: 'k3同步状态名称',
      valueProperty: 'k3Status',
      width: 140,
    },
    {
      prop: 'billTypeName',
      label: '费用类型名称',
      valueProperty: 'billType',
      width: 140,
    },
    {
      prop: 'specialBearName',
      label: '专项承担名称',
      valueProperty: 'specialBear',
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
    const res = await fetchPayCenterTransferOrderRecords(params).finally(() => {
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

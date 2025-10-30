import type { FormConfig, SelectOptions } from '@oppein/vue-component-plus'
import { computed, ref } from 'vue'

export function usePayCenterTransferOrderForm() {
  /** **** 表单options */

  const typeOptions = ref<SelectOptions>([
    { label: '转入', value: 1 },
    { label: '转出', value: 2 },
  ])

  const specialBearOptions = ref<SelectOptions>([
    { label: '是', value: 1 },
    { label: '否', value: 0 },
  ])

  const isXpayOptions = ref<SelectOptions>([
    { label: '否', value: 0 },
    { label: '是', value: 1 },
  ])

  const k3StatusOptions = ref<SelectOptions>([
    { label: '未处理', value: 0 },
    { label: '处理中', value: 1 },
    { label: '失败', value: 2 },
    { label: '成功', value: 3 },
  ])

  const xpayStatusOptions = ref<SelectOptions>([
    { label: '未处理', value: 0 },
    { label: '处理中', value: 1 },
    { label: '失败', value: 2 },
    { label: '成功', value: 3 },
  ])

  // 从这里开始实现options的获取

  // 获取字典数据

  /** *** 表单数据 */
  // searchConfig主要提供给列表搜索组件使用
  const searchConfig = computed<FormConfig[]>(() => [
    {
      label: '订单id',
      property: 'id',
      type: 'input',
    },
    {
      label: '转账类型',
      property: 'type',
      type: 'select',
      options: typeOptions.value,
    },
    {
      label: '流程类型',
      property: 'billType',
      type: 'input',
    },
    {
      label: 'bpm流程单据id',
      property: 'processId',
      type: 'input',
    },
    {
      label: 'bpm流程明细行号',
      property: 'no',
      type: 'input',
    },
    {
      label: 'bpm发起id',
      property: 'applyId',
      type: 'input',
    },
    {
      label: '流程单据编码',
      property: 'billNo',
      type: 'input',
    },
    {
      label: '金额（单位分）',
      property: 'amount',
      type: 'input',
    },
    {
      label: '支付状态',
      property: 'status',
      type: 'input',
    },
    {
      label: '应用编码',
      property: 'appCode',
      type: 'input',
    },
    {
      label: '子应用编码',
      property: 'subAppCode',
      type: 'input',
    },
    {
      label: '订单来源服务名称',
      property: 'serviceName',
      type: 'input',
    },
    {
      label: '订单编号',
      property: 'orderNo',
      type: 'input',
    },
    {
      label: '业务订单号',
      property: 'businessOrderNo',
      type: 'input',
    },
    {
      label: '转账描述信息',
      property: 'description',
      type: 'input',
    },
    {
      label: '订单失效时间',
      property: 'expireDt',
      type: 'date',
    },
    {
      label: '转账成功时间',
      property: 'successDt',
      type: 'date',
    },
    {
      label: '渠道类型',
      property: 'channelType',
      type: 'input',
    },
    {
      label: 'bpm流程部分参数',
      property: 'bpmParam',
      type: 'input',
    },
    {
      label: '经销商id',
      property: 'orgId',
      type: 'input',
    },
    {
      label: '客户编码K3客户编码)',
      property: 'storeCode',
      type: 'input',
    },
    {
      label: '客户名称(K3客户名称)',
      property: 'storeName',
      type: 'input',
    },
    {
      label: '承担/收益部门组织编码(K3库存组织编码)',
      property: 'profitOrgCode',
      type: 'input',
    },
    {
      label: '承担/收益部门组织名称(K3库存组织名称）',
      property: 'profitOrgName',
      type: 'input',
    },
    {
      label: '承担/收益部门编码(K3部门编码)',
      property: 'profitDepartCode',
      type: 'input',
    },
    {
      label: '承担/收益部门名称(K3部门名称)',
      property: 'profitDepartName',
      type: 'input',
    },
    {
      label: '客户所属营销线编码(K3库存组织编码)',
      property: 'storeOrgCode',
      type: 'input',
    },
    {
      label: '客户所属营销线id(K3库存组织id)',
      property: 'storeOrgId',
      type: 'input',
    },
    {
      label: '客户所属营销线名称(K3库存组织名称)',
      property: 'storeOrgName',
      type: 'input',
    },
    {
      label: '明细详情',
      property: 'applyDetails',
      type: 'input',
    },
    {
      label: '备注',
      property: 'remark',
      type: 'input',
    },
    {
      label: 'bpm通用摘要',
      property: 'comment',
      type: 'input',
    },
    {
      label: '经办人(OA工号)',
      property: 'applyPersonNo',
      type: 'input',
    },
    {
      label: '经办人（OA姓名）',
      property: 'applyPersonName',
      type: 'input',
    },
    {
      label: '经办部门编码(OA部门编码)',
      property: 'applyDeptCode',
      type: 'input',
    },
    {
      label: '经办部门名称(OA部门名称)',
      property: 'applyDeptName',
      type: 'input',
    },
    {
      label: '部门审核人(OA工号)',
      property: 'deptApproveNo',
      type: 'input',
    },
    {
      label: '部门审核人（OA姓名)',
      property: 'deptApproveName',
      type: 'input',
    },
    {
      label: '财务审核人工号',
      property: 'accPersonNo',
      type: 'input',
    },
    {
      label: '财务审核人名称',
      property: 'accPersonName',
      type: 'input',
    },
    {
      label: '专项承担',
      property: 'specialBear',
      type: 'select',
      options: specialBearOptions.value,
    },
    {
      label: '费用K3物料编码',
      property: 'materielCode',
      type: 'input',
    },
    {
      label: '费用K3物料名称',
      property: 'materielName',
      type: 'input',
    },
    {
      label: '业务日期',
      property: 'applyDate',
      type: 'date',
    },
    {
      label: '原始金额',
      property: 'originalAmount',
      type: 'input',
    },
    {
      label: '是否对接结算中心',
      property: 'isXpay',
      type: 'select',
      options: isXpayOptions.value,
    },
    {
      label: 'k3单据号',
      property: 'k3BillNo',
      type: 'input',
    },
    {
      label: 'k3同步状态',
      property: 'k3Status',
      type: 'select',
      options: k3StatusOptions.value,
    },
    {
      label: '结算中心对接状态',
      property: 'xpayStatus',
      type: 'select',
      options: xpayStatusOptions.value,
    },
    {
      label: '结算流水号',
      property: 'settlementNo',
      type: 'input',
    },
    {
      label: '结算时间',
      property: 'settlementTime',
      type: 'date',
    },
    {
      label: 'k3同步时间',
      property: 'k3RespTime',
      type: 'date',
    },
    {
      label: '创建时间',
      property: 'createDt',
      type: 'date',
    },
    {
      label: '最后更新时间',
      property: 'lastUpdateDt',
      type: 'date',
    },
    {
      label: '客户所属事业线（UC顶级线别）',
      property: 'orgBelongMarketClassify',
      type: 'input',
    },
    {
      label: '业务所属事业部',
      property: 'belongMarketClassify',
      type: 'input',
    },
    {
      label: '业务所属事业部名称',
      property: 'belongMarketClassifyName',
      type: 'input',
    },
    {
      label: '商场组织编码',
      property: 'orgNo',
      type: 'input',
    },
    {
      label: '商场名称',
      property: 'orgName',
      type: 'input',
    },
    {
      label: '业务类型',
      property: 'businessType',
      type: 'input',
    },
    {
      label: '业务名称',
      property: 'businessName',
      type: 'input',
    },
    {
      label: '失败原因',
      property: 'failMsg',
      type: 'input',
    },
    {
      label: '创建人',
      property: 'creator',
      type: 'input',
    },
  ])

  return {
    searchConfig,
  }
}

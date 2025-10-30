import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface TransferOrderCO {
  /** 订单id */
  id: string
  /** 1:转入 2：转出 */
  type: string
  /** 流程类型 */
  billType: string
  /** bpm流程单据id */
  processId: string
  /** bpm流程明细行号 */
  no: number
  /** bpm发起id */
  applyId: string
  /** 流程单据编码 */
  billNo: string
  /** 金额（单位分） */
  amount: number
  /** 支付状态 */
  status: string
  /** 应用编码 */
  appCode: string
  /** 子应用编码 */
  subAppCode: string
  /** 订单来源服务名称 */
  serviceName: string
  /** 订单编号 */
  orderNo: string
  /** 所选渠道ID */
  channelId: string
  /** 业务订单号 */
  businessOrderNo: string
  /** 三位货币代码,人民币:cny */
  currency: string
  /** 客户端 IP */
  clientIp: string
  /** 设备 */
  device: string
  /** 转账描述信息 */
  description: string
  /** 通知地址 */
  callbackUrl: string
  /** 订单失效时间 */
  expireDt: number
  /** 转账成功时间 */
  successDt: number
  /** 渠道类型 */
  channelType: string
  /** 父订单id */
  parentOrderId: string
  /** bpm流程部分参数 */
  bpmParam: string
  /** 经销商id */
  orgId: string
  /** 客户编码K3客户编码) */
  storeCode: string
  /** 客户名称(K3客户名称) */
  storeName: string
  /** 承担/收益部门组织编码(K3库存组织编码) */
  profitOrgCode: string
  /** 承担/收益部门组织名称(K3库存组织名称） */
  profitOrgName: string
  /** 承担/收益部门编码(K3部门编码) */
  profitDepartCode: string
  /** 承担/收益部门名称(K3部门名称) */
  profitDepartName: string
  /** 客户所属营销线编码(K3库存组织编码) */
  storeOrgCode: string
  /** 客户所属营销线id(K3库存组织id) */
  storeOrgId: string
  /** 客户所属营销线名称(K3库存组织名称) */
  storeOrgName: string
  /** 明细详情 */
  applyDetails: string
  /** 是否支持信用额度 */
  supportCreditLimit: boolean
  /** 备注 */
  remark: string
  /** 前置k3账户余额 */
  k3BalanceBefore: number
  /** 后置k3账户余额 */
  k3BalanceAfter: number
  /** bpm通用摘要 */
  comment: string
  /** bpm费用摘要内容（明细层级） */
  personalizedSummary: string
  /** 是否为逆向订单 */
  reverseOrder: boolean
  /** 经办人(OA工号) */
  applyPersonNo: string
  /** 经办人（OA姓名） */
  applyPersonName: string
  /** 经办部门编码(OA部门编码) */
  applyDeptCode: string
  /** 经办部门名称(OA部门名称) */
  applyDeptName: string
  /** 是否部门审批 */
  isDeptApproval: boolean
  /** 部门审核人(OA工号)，当部门审批为true时必填 */
  deptApproveNo: string
  /** 部门审核人（OA姓名)，当部门审批为true时必填 */
  deptApproveName: string
  /** 是否财务审核 */
  isAccApproval: boolean
  /** 财务审核人工号 */
  accPersonNo: string
  /** 财务审核人名称 */
  accPersonName: string
  /** 专项承担(1代表是，0代表否) */
  specialBear: string
  /** 费用K3物料编码 */
  materielCode: string
  /** 费用K3物料名称 */
  materielName: string
  /** 业务日期 */
  applyDate: number
  /** 原始金额 */
  originalAmount: number
  /** 是否对接结算中心 0否 1是 */
  isXpay: number
  /** k3单据号 */
  k3BillNo: string
  /** k3同步状态（0未处理、1处理中、2失败、3成功） */
  k3Status: number
  /** 结算中心对接状态（0未处理、1处理中、2失败、3成功） */
  xpayStatus: number
  /** 结算流水号 */
  settlementNo: string
  /** 结算时间 */
  settlementTime: number
  /** k3同步时间 */
  k3RespTime: number
  /** 创建时间 */
  createDt: number
  /** 最后更新时间 */
  lastUpdateDt: number
  /** 客户所属事业线（UC顶级线别） */
  orgBelongMarketClassify: string
  /** 业务所属事业部 */
  belongMarketClassify: string
  /** 业务所属事业部名称 */
  belongMarketClassifyName: string
  /** 商场组织编码 */
  orgNo: string
  /** 商场名称 */
  orgName: string
  /** 业务类型 */
  businessType: string
  /** 业务名称 */
  businessName: string
  /** 失败原因 */
  failMsg: string
  /** 创建人 */
  creator: string
  /** 创建人id */
  creatorId: string
  /** 最后修改人 */
  lastUpdator: string
  /** 最后修改人id */
  lastUpdatorId: string
  /** BPM同步状态 */
  bpmStatusName: string
  /** 结算中心对接状态名称 */
  xpayStatusName: string
  /** k3同步状态名称 */
  k3StatusName: string
  /** 费用类型名称 */
  billTypeName: string
  /** 专项承担名称 */
  specialBearName: string
}

export async function fetchPayCenterTransferOrderRecords(params: any) {
  return await request<ListData<TransferOrderCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'transferPageFindByCriteria',
    displays: [
      'id',
      'billType',
      'processId',
      'no',
      'applyId',
      'billNo',
      'amount',
      'status',
      'appCode',
      'subAppCode',
      'serviceName',
      'orderNo',
      'channelId',
      'businessOrderNo',
      'description',
      'expireDt',
      'successDt',
      'orgId',
      'storeCode',
      'storeName',
      'profitOrgCode',
      'profitOrgName',
      'profitDepartCode',
      'profitDepartName',
      'storeOrgCode',
      'storeOrgId',
      'storeOrgName',
      'applyDetails',
      'k3BalanceBefore',
      'k3BalanceAfter',
      'comment',
      'applyPersonNo',
      'applyPersonName',
      'applyDeptCode',
      'applyDeptName',
      'deptApproveNo',
      'deptApproveName',
      'accPersonNo',
      'accPersonName',
      'materielCode',
      'materielName',
      'applyDate',
      'originalAmount',
      'k3BillNo',
      'settlementNo',
      'settlementTime',
      'k3RespTime',
      'createDt',
      'orgBelongMarketClassify',
      'belongMarketClassify',
      'belongMarketClassifyName',
      'orgNo',
      'orgName',
      'businessType',
      'businessName',
      'failMsg',
      'xpayStatus',
      'k3Status',
      'billType',
      'specialBear',
    ],
    ...params,
  })
}

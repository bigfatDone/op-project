import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface BpmReconcilationCO {
  /** 对账类型，1:日对账，2：月对账 */
  type: string
  /** 1成功，0失败 */
  status: string
  /** 备注 */
  remark: string
  /** 支付平台总金额 */
  paymentTotalAmount: number
  /** bpm总金额 */
  bpmTotalAmount: number
  /** 支付平台总笔数 */
  paymentNum: number
  /** bpm总笔数 */
  bpmNum: number
  /** 账单的日期（20220101,202201） */
  date: number
  /** 创建时间 */
  createDt: string
  /** 对账失败明细 */
  failRecords: any[]
  /** 对账类型名称 */
  typeName: string
  /** 对账结果名称 */
  statusName: string
}

export async function fetchPayCenterBpmReconcilationRecords(params: any) {
  return await request<ListData<BpmReconcilationCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'bpmReconcilationPageFindByCriteria',
    displays: ['id', 'remark', 'status', 'paymentTotalAmount', 'bpmTotalAmount', 'paymentNum', 'bpmNum', 'date', 'createDt', 'type'],
    ...params,
  })
}

import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface UpReconcilationCO {
  /** 对账日期 */
  date: number
  /** 支付平台账单数 */
  paymentNum: number
  /** 银联账单数 */
  upNum: number
  /** 支付平台总金额 */
  paymentAmount: number
  /** 银联总金额 */
  upAmount: number
  /** 对账结果 */
  status: string
  /** 备注 */
  remark: string
  /** 创建时间 */
  createDt: number
  /** 最后更新时间 */
  lastUpdateDt: number
  /** 对账结果名称 */
  statusName: string
}

export async function fetchPayCenterUpReconcilationRecords(params: any) {
  return await request<ListData<UpReconcilationCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'upReconcilationFindByCriteria',
    displays: ['date', 'paymentNum', 'upNum', 'paymentAmount', 'upAmount', 'status', 'remark', 'createDt', 'lastUpdateDt', 'status'],
    ...params,
  })
}

import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'
export interface ClientCO {
  /** 主键ID */
  id: string
  /** 应用名称 */
  serviceName: string
  /** 通信加密秘钥 */
  secret: string
  /** 通知方式：CALLBACK(回调)  EVENT(事件) */
  notifyWay: string
  /** 默认支付回调地址 */
  payNotifyUrl: string
  /** 默认退款回调地址 */
  refundNotifyUrl: string
  /** 商户支付回调地址 */
  spPayNotifyUrl: string
  /** 商户退款回调地址 */
  spRefundNotifyUrl: string
  /** 通知方式名称 */
  notifyWayName?: string
}

const ajax = () => new AjaxConfig()

export async function fetchPayCenterClientRecords(params: any) {
  return await request<ListData<ClientCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'clientPageFindByCriteria',
    displays: ['id', 'serviceName', 'notifyWay', 'secret', 'payNotifyUrl', 'refundNotifyUrl', 'spPayNotifyUrl', 'spRefundNotifyUrl'],
    ...params,
  })
}

export async function deletePayCenterClient(id: string) {
  return await request(ajax().post('payment/config/client/delete').format('json'), [id])
}

export async function createPayCenterClient(data: Omit<ClientCO, 'id'>) {
  return await request(ajax().post('payment/config/client/create').format('json'), data)
}

export async function updatePayCenterClient(data: ClientCO) {
  return await request(ajax().put('payment/config/client/modify').format('json'), data)
}

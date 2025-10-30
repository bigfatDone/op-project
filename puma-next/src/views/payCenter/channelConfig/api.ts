import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface ChannelConfigCO {
  /** 主键ID */
  id: string
  /** 渠道类型 */
  channelType: string
  /** 应用编码 */
  appCode: string
  /** 子应用编码 */
  subAppCode: string
  /** 渠道额外配置参数 */
  extendParams: string
  /** 支付渠道默认配置商户id */
  merchantId: string
  /** 控制开关 渠道状态,1-停止使用,0-使用中 */
  status: string
  /** 备注 */
  remark: string
  /** 订单有效时长(秒) */
  validTimes: number
  /** 关联经销商ID */
  orgId: string
  /** 品牌编码 */
  brandCode: string
  /** 品类编码 */
  categoryCode: string
  /** 子商户号 */
  subMchid: string
  /** 渠道类型名称 */
  channelTypeName?: string
  /** 渠道状态名称 */
  statusName?: string
}

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createPaymentChannelConfig(params: Omit<ChannelConfigCO, 'id' | 'brandCode' | 'categoryCode' | 'subMchid'>) {
  return await request<any>(ajax().post('/payment/config/channel/create').format('json'), params)
}

export async function updatePaymentChannelConfig(params: Omit<ChannelConfigCO, 'brandCode' | 'categoryCode' | 'subMchid'>) {
  return await request<any>(ajax().post('/payment/config/channel/modify').format('json'), params)
}

export async function fetchPaymentChannelConfigRecords(params: any) {
  return await request<ListData<ChannelConfigCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'channelConfigPageFindByCriteria',
    displays: [
      'channelType',
      'appCode',
      'subAppCode',
      'extendParams',
      'merchantId',
      'status',
      'remark',
      'validTimes',
      'orgId',
      'brandCode',
      'categoryCode',
      'subMchid',
    ],
    ...params,
  })
}

export async function deletePaymentChannelConfig(params: any) {
  return await request<any>(ajax().post('payment/config/channel/delete').format('json'), params)
}
export async function getMerchantList(params: any) {
  return await request<any>(ajax().post('/payment/config/merchant/pageFindByCriteria').format('json'), params)
}
export async function bindPayChannel(params: any) {
  return await request<any>(ajax().post('/payment/config/channel/bind').format('json'), params)
}

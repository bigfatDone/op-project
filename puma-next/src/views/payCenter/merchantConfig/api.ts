import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()
export interface MerchantConfigCO {
  /** 主键ID */
  id: string
  /** 渠道商分配的商户ID */
  merchantNo: string
  /** 商户类型：WX(微信)，ALIPAY（支付宝） */
  merchantType: string
  /** 商户名称 */
  name: string
  /** 参数 */
  configParams: string
  /** 银行卡号 */
  bankNo: string
  /** 所属银行 */
  bankName: string
  /** 所属支行 */
  bankBranchName: string
  /** 经销商组织id */
  orgId: string
  /** 银联签约id */
  signingId: string
  /** 银联是否已配置 */
  configured: boolean
  /** 商户类型名称 */
  merchantTypeName: string
}

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createPayCenterMerchantConfig(params: any) {
  return await request<any>(ajax().post('payment/config/merchant/create').format('json'), params)
}

export async function updatePayCenterMerchantConfig(params: any) {
  return await request<any>(ajax().post('payment/config/merchant/modify').format('json'), params)
}

export async function fetchPayCenterMerchantConfigRecords(params: any) {
  return await request<ListData<MerchantConfigCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'merchantConfigPageFindByCriteria',
    displays: [
      'merchantNo',
      'name',
      'configParams',
      'bankNo',
      'bankName',
      'bankBranchName',
      'orgId',
      'signingId',
      'configured',
      'merchantType',
    ],
    ...params,
  })
}

export async function deletePayCenterMerchantConfig(params: any) {
  return await request<any>(ajax().post('payment/config/merchant/delete').format('json'), params)
}

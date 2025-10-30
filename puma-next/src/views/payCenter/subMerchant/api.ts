import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

export interface SpSubMerchantCO {
  /** 主键ID */
  id: string
  /** 归属经销商ID */
  orgId: string
  /** 商户类型：WX(微信)，ALIPAY（支付宝） */
  merchantType: string
  /** 服务商商户号 */
  spMerchantNo: string
  /** 子商户商户号 */
  subMerchantNo: string
  /** 子商户公司名称 */
  companyName: string
  /** 子商户名称 */
  merchantName: string
  /** 子商户LOGO */
  merchantLogoUrl: string
  /** 子商户状态， 未启用：0，启用：1, -1 已注销（只是内部注销，微信那边未注销） */
  status: number
  /** 备注 */
  remark: string
  /** 银行卡号 */
  bankNo: string
  /** 拓展参数 */
  extendParams: string
  /** 所属银行 */
  bankName: string
  /** 所属支行 */
  bankBranchName: string
  /** 银联签约id */
  signingId: string
  /** 银联是否已配置 */
  configured: boolean
  /** 创建人 */
  creator: string
  /** 创建者id */
  creatorId: string
  /** 创建时间 */
  createDt: string
  /** 最后更新人 */
  lastUpdator: string
  /** 最后更新人ID */
  lastUpdatorId: string
  /** 最后更新时间 */
  lastUpdateDt: string
  /** 逻辑删除时间 */
  deleteDt: string
  /** 是否删除:0否1是 */
  deleted: number
  /** 商户类型名称 */
  merchantTypeName: string
  /** 子商户状态名称 */
  statusName: string
}

const ajax = () => new AjaxConfig()
export async function createPayCenterSubMerchant(params: any) {
  return await request<any>(ajax().post('payment/spSubMerchant/create').format('json'), params)
}

export async function updatePayCenterSubMerchant(params: any) {
  return await request<any>(ajax().post('payment/spSubMerchant/update').format('json'), params)
}

export async function fetchPayCenterSubMerchantRecords(params: any) {
  return await request<ListData<SpSubMerchantCO>>(ajax().post('payment/smartQuery').format('json'), {
    executor: 'spSubMerchantPageFindByCriteria',
    displays: [
      'id',
      'orgId',
      'spMerchantNo',
      'subMerchantNo',
      'companyName',
      'merchantName',
      'merchantLogoUrl',
      'remark',
      'bankNo',
      'extendParams',
      'bankName',
      'bankBranchName',
      'signingId',
      'configured',
      'creator',
      'createDt',
      'merchantType',
      'status',
    ],
    ...params,
  })
}

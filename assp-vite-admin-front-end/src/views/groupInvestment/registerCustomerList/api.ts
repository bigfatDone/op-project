import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export interface RegisterCustomerCO {
  /** 主键 */
  id: string
  /** 客户姓名 */
  customerName: string
  /** 客户手机号码 */
  customerMobile: string
  /** 欲投资品牌-品类名 */
  intendedBrandCategoryName: string
  /** 欲投资品牌-品类code */
  intendedBrandCategoryCode: string
  /** 欲投资省级 */
  intendedProvince: string
  /** 欲投资地级市 */
  intendedCity: string
  /** 欲投资县级 */
  intendedCounty: string
  /** 欲投资省级code */
  intendedProvinceCode: number
  /** 欲投资地级市code */
  intendedCityCode: number
  /** 欲投资县级code */
  intendedCountyCode: number
  /** 招商渠道：枚举：RETAIL：零售，OVERALL:整装 */
  channel: string
  /** 来源渠道：枚举：集团官网：GROUP、微信公众号:WECHAT、手动录入：MANUAL */
  sourceChannel: string
  /** 分配状态：未分配：UNASSIGN、已分配：ASSIGNED */
  assignType: string
  channelName: string
  sourceChannelName: string
  assignTypeName: string
  /** 备注说明 */
  remark: string
  /** 创建人名称 */
  creator: string
  /** 创建人ID */
  creatorId: string
  /** 创建时间 */
  createDt: string
  /** 最后修改人名称 */
  lastUpdator: string
  /** 最后修改人ID */
  lastUpdatorId: string
  /** 最后修改时间 */
  lastUpdateDt: string
  /** 删除时间 */
  deleteDt: string
  /** 逻辑删除 */
  deleted: number
}

export async function createGroupInvestmentRegisterCustomer(params: any) {
  return await request<any>(ajax().post('investment/registerCustomer/create').format('json'), params)
}

export async function fetchGroupInvestmentRegisterCustomerRecords(params: any) {
  return await request<ListData<RegisterCustomerCO>>(ajax().post('investment/smartQuery').format('json'), {
    executor: 'registerCustomer',
    displays: [
      'customerName',
      'customerMobile',
      'intendedBrandCategoryName',
      'intendedProvince',
      'intendedCity',
      'intendedCounty',
      'channel',
      'sourceChannel',
      'assignType',
      'createDt',
    ],
    ...params,
    orderDescs: [
      {
        property: 'createDt',
        desc: true,
      },
    ],
  })
}

export async function deleteGroupInvestmentRegisterCustomer(params: string) {
  return await request<any>(ajax().post('investment/registerCustomer/delete').format('json'), { id: params })
}

export async function readGroupInvestmentRegisterCustomerDetail(id: string) {
  return await request<any>(ajax().get('investment/registerCustomer/detail').format('json'), { id })
}

export async function exportGroupInvestmentRegisterCustomer(params: any) {
  return await request<any>(ajax().post('investment/registerCustomer/export').format('json').setResponseType('blob'), params)
}
export async function importGroupInvestmentRegisterCustomer(params: any) {
  return await request<any>(ajax().post('investment/registerCustomer/importExcel').format('form'), params)
}

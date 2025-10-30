import { postGetCustomerOrderListByOrderIdList } from '@src/request/designordercenter/internal/customerOrder/getCustomerOrderListByOrderIdList/post'
import { getCheckWhitelistByBusinessTypeAndBusinessId } from '@src/request/internal/whitelist/checkWhitelistByBusinessTypeAndBusinessId/get'
/**
 * 按客下单白名单
 * @param params
 * @returns
 */
export async function customerOrderCheckSpecial(businessId: string): Promise<boolean> {
  return await getCheckWhitelistByBusinessTypeAndBusinessId({ businessType: 'customer_order', businessId })
}
/**
 * 不是以下订单来源需要检查白名单
 * JJJR/mtds_field_erection_code/mtds_store_build/opyc_mall/jpxcx_mall/cdxcx_mall/mjxcx_mall/zzdjj_mall/jtscxcx_mall/MTDSmobile
 */
export async function opCustomerOrderCheckSpecialBySource(source: string) {
  return ![
    'JJJR',
    'mtds_field_erection_code',
    'mtds_store_build',
    'opyc_mall',
    'jpxcx_mall',
    'cdxcx_mall',
    'mjxcx_mall',
    'zzdjj_mall',
    'jtscxcx_mall',
    'MTDSmobile'
  ].includes(source)
}

/**
 * 通过ids判断是否按客工厂订单
 */
export async function customerOrderCheckSpecialByOrderIds(idList: string[]) {
  const res = await postGetCustomerOrderListByOrderIdList({ orderIdList: idList })
  return res?.length === idList.length
}

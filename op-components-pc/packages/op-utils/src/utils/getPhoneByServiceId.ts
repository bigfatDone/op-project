import { getQueryByServiceId } from '@src/request/designordercenter/customerOrder/queryByServiceId/get'
import { getPhoneNumber } from './decryptTel'

/**
 * 通过服务号ID获取电话明文
 * @param serviceId 服务号ID
 * @returns Promise<string> 返回电话号码明文
 */
export async function getPhoneByServiceId(serviceId: string | number): Promise<string> {
  if (!serviceId) return ''

  // 1. 通过服务号ID获取服务号信息
  const serviceInfo = await getQueryByServiceId({ serviceId })
  if (!serviceInfo?.telEncrypt) return ''

  // 2. 通过密文获取电话号码明文
  return await getPhoneNumber(serviceInfo.telEncrypt)
}

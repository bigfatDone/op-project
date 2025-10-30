import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'
export interface SelectLine {
  belongDepartmentId: string
  belongDepartmentName: string
  belongMarketClassify: string
  children: null | SelectLine[]
  id: string
  level: number
  name: string
  parentId: string
  parentIds: string
  parentIdsName: string
  profitDepartmentId: string
  profitDepartmentName: string
  profitMarketingCenterId: string
  profitMarketingCenterName: string
  sort: number
  type: string
}
/**
 * 获取线别详细信息
 * @param params
 * @returns
 */
export async function reqSelectLineById(id: string) {
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<SelectLine>>('/ucenterapi/internal/line/selectLineById', { params: { id }, _cache: true })
  return data
}

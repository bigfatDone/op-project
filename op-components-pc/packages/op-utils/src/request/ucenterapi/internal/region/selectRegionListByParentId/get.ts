import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'
import { RegionCO } from '../selectRegionById/get'
/**
 * 根据 行政区划PID 获取行政区划信息列表
 * @param parentId
 * @returns
 */
export async function reqSelectRegionListByParentId(parentId: string) {
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<RegionCO[]>>('/ucenterapi/internal/region/selectRegionListByParentId', { params: { parentId } })
  return data
}

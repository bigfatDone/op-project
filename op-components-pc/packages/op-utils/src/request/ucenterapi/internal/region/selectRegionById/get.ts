import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

export interface RegionCO {
  /** id	string	  非必须  行政区划ID	 */
  id: string
  /** name	string	  非必须  行政区划名称	 */
  name: string
  /** code	string	  非必须  行政区划代码	 */
  code: string
  /** pid	string	  非必须  行政区划 上级ID	 */
  pid: string
  /** pids	string	  非必须  行政区划 上级ID串	 */
  pids: string
  /** pidsName	string	  非必须  行政区划 上级ID串名称	 */
  pidsName: string
  /** level	integer	  非必须  行政区划 级别	 */
  level: number
  /** countryId	string	  非必须  行政区划 国家ID	 */
  countryId: string
  /** countryName	string	  非必须  行政区划 国家名称 */
  countryName: string
  children: RegionCO[]
}
/**
 * 根据 行政区划ID 获取行政区划信息
 * @param id
 */
export async function reqSelectRegionById(id: string) {
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<RegionCO>>('/ucenterapi/internal/region/selectRegionById', { params: { id }, _cache: true })
  return data
}

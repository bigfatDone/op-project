import { selfAxios } from '@src/axios/selfAxios'
import { MtdsPageResponse, OpResponseType } from '@src/types/responseType'

export interface ReqNewGetSpecialPageByConParams {
  platformName: string
  businessId?: string
  business?: string
  rosterType?: string
  objectType?: string
  orgNo?: string
  rosterValue?: string
  pageSize: number
}
export interface ReqNewGetSpecialPageByConResponse {
  /** business: "quotation_list" */
  business: string
  /** businessType: "" */
  businessType: string
  /** businessValue: "" */
  businessValue: string
  /** createDt: 1712563412000 */
  createDt: number
  /** creatorId: "973130948600135680" */
  creatorId: string
  /** creatorName: "张佳" */
  creatorName: string
  /** deleted: 0 */
  deleted: number
  /** effectiveTime: 1712563413000 */
  effectiveTime: number
  /** endTime: 4834627413000 */
  endTime: number
  /** id: "974656929706770432" */
  id: string
  /** objectType: "MTDS账号" */
  objectType: string
  /** orgNo: "S000044" */
  orgNo: string
  /** platformName: "DESIGN系统" */
  platformName: string
  /** remarks: "" */
  remarks: string
  /** rosterStatus: 0 */
  rosterStatus: number
  /** rosterType: "白名单" */
  rosterType: string
  /** rosterValue: "ALL" */
  rosterValue: string
  /** specifiedEndTime: null */
  specifiedEndTime: null
  /** specifiedStartTime: null */
  specifiedStartTime: null
  /** updateDt: 1712563412000 */
  updateDt: number
  /** updatorId: "973130948600135680" */
  updatorId: string
  /** updatorName: "张佳" */
  updatorName: string
}
/**
 * 分页查询 特殊名单
 * @deprecated 后端接口没有查到
 * @param params
 * @returns
 */
export async function reqNewGetSpecialPageByCon(params: ReqNewGetSpecialPageByConParams) {
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<MtdsPageResponse<ReqNewGetSpecialPageByConResponse>>>(
    '/designapi/design/salesRendering/newGetSpecialPageByCon',
    params,
    {
      _cache: true
    }
  )
  return data
}

import { AjaxConfig, request } from '@oppein-component-plus/services'
import { ASSP_EUREKA } from '~/src/api/constract'
import type { FlowRelation } from '~/src/api/marketSubsidy'
import type { ASSPListData } from '~/src/api/types'

const ajax = () => new AjaxConfig()

// FIXME: 自行按需替换类型, 和替换接口请求方式（get/post）
export async function createMarketReportActivityList(params: any) {
  return await request<any>(ajax().post(`${ASSP_EUREKA}/assp/activityCommon/v1/save`).format('json'), params)
}

export async function fetchMarketReportActivityListRecords(params: any): Promise<ASSPListData<FlowRelation>> {
  const res: any = await request<any>(ajax().post(`${ASSP_EUREKA}/assp/activityCommon/v1/listJson`).format('json'), {
    ...params,
  })
  return res
}

export async function readMarketReportActivityListDetail(id: string) {
  return await request<any>(ajax().get(`${ASSP_EUREKA}/assp/activityCommon/v1/getDetail`).format('json'), { id })
}

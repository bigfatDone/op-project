import { AjaxConfig, request } from '@oppein-component-plus/services'
import { ASSP_EUREKA } from './constract'
import type { ASSPResponse } from './types'

const ajax = () => new AjaxConfig()

export async function batchUpdateActivityColumn(
  params: string[],
  val: {
    status?: 0 | 1
    del?: 0 | 1
  }
): Promise<ASSPResponse> {
  const res: any = await request<any>(ajax().post(`${ASSP_EUREKA}/assp/activityCommon/v1/updateOneColumn`).format('json'), {
    ids: params,
    ...val,
  })
  return res
}

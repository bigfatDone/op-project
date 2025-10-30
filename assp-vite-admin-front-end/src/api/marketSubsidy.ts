import type { ListData } from '@oppein-component-plus/services'
import { AjaxConfig, request } from '@oppein-component-plus/services'
import { ASSP_EUREKA } from './constract'
import type { ASSPListData, asspQueryParams } from './types'

const ajax = () => new AjaxConfig()

// 补贴明细列表接口，基于工作流mongoDB接口的二次封装
export async function fetchMarketSubsidyDetailListRecords(params: any) {
  return await request<ListData<any>>(ajax().post(`${ASSP_EUREKA}/assp/subsidiesProject/v1/pageFindActiveByESAndAuth`).format('json'), {
    rolePlatformType: 'ASSP',
    ...params,
  })
}

export interface FlowRelation {
  boAlias: string
  brand: string
  businessOnline: string
  businessOnlineId: string
  businessType: number
  businessTypeName: string
  category: string
  coverPicture: string
  createBy: string
  createOrgId: string
  createTime: string
  flowDefId: string
  flowDefKey: string
  flowDefName: string
  flowFormKey: string
  formKey: string
  id: string
  processType: number
  prop1: string
  type: number
  updateBy: string
  updateTime: string
  year: string
  [key: string]: any
}
//获取营销补贴关系（分页）
export async function shopFlowSelectList(data?: asspQueryParams): Promise<ASSPListData<FlowRelation>> {
  const _params = Object.assign(
    {
      groupRelation: 'AND',
      params: {},
      querys: [
        {
          property: 'TYPE',
          value: 1,
          group: 'main',
          operation: 'EQUAL',
          relation: 'AND',
        },
      ],
      sorter: [
        {
          direction: 'ASC',
          property: 'id',
        },
      ],
    },
    data
  )
  const res: any = await request<any>(
    ajax()
      .post(`${ASSP_EUREKA}/assp/shopFlowSelect/v1/listJson`)
      .format('json')
      .setCache({
        methods: ['post'],
      }),
    _params
  )

  return res
}

export interface PermissionLineCo {
  belongDepartmentId?: string
  belongDepartmentName?: string
  belongMarketClassify: string
  id?: string
  level?: number
  name: string
  parentId?: string
  parentIds?: string
  parentIdsName?: string
  profitDepartmentId?: string
  profitDepartmentName?: string
  profitMarketingCenterId?: string
  profitMarketingCenterName?: string
  salesId?: string
  sort?: number
  type?: string
}
/**
 * 获取补贴相关的权限事业线
 * @returns
 */
export async function getPermissionLineCo() {
  return await request<PermissionLineCo[]>(
    ajax().get(`${ASSP_EUREKA}/assp/subsidiesProject/v1/getPermissionLineCo`).format('json').setCache()
  )
}

export async function getReportFlowRelation(): Promise<{ state: boolean; value: FlowRelation[] }> {
  const res: any = await request<FlowRelation[]>(
    ajax()
      .post(`${ASSP_EUREKA}/assp/shopFlowSelect/v1/getAll`)
      .format('json')
      .setCache({ methods: ['post'] }),
    {}
  )
  return res
}

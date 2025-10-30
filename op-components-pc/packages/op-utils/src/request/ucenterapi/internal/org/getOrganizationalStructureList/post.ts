import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

interface ReqGetOrganizationalStructureListParams {
  orgType: 'AGENT'
  orgId: string
}
export interface OrgDetCO {
  id: string
  //是否测试数据（默认：0正常，1测试）
  isDataType: number
  //树状结构层次数
  level: number
  name: string
  //组织编号
  no: string
  //组织架构树 上级ID
  orgId: string
  //组织架构树 上级ID 删除状态
  superiorDelFlag: string
  superiorId: string
  //类型分为:欧派:oppein、商场:agent、门店:shop、部门:department、公司:company
  type: string
}
export interface OrgPosCO {
  id: string
  level: number
  name: string
  no: string
  orgId: string
  //组织架构树 上级ID 删除状态
  superiorDelFlag: string
  //组织架构树 上级ID
  superiorId: string
  //职位分类编码
  type: string
}
export interface OrgUserCO {
  //用户账号
  account: string
  id: string
  name: string
  //工号
  no: string
  orgId: string
  orgNo: string
  shopId: string
  //用户状态 0为禁用,1为启用
  status: number
  superiorDelFlag: string
  superiorId: string
}
interface ReqGetOrganizationalStructureListResponse {
  // 部门
  departmentList: OrgDetCO[]
  // 岗位
  positionList: OrgPosCO[]
  // 员工
  userList: OrgUserCO[]
}
/**
 * 根据 通用条件 获取组织结构信息列表
 * @param params
 * @returns
 */
export async function reqGetOrganizationalStructureList(params: ReqGetOrganizationalStructureListParams) {
  const axiosParams: ReqGetOrganizationalStructureListParams = {
    orgId: params.orgId,
    orgType: params.orgType
  }
  const {
    data: { data }
  } = await selfAxios.post<OpResponseType<ReqGetOrganizationalStructureListResponse>>('/ucenterapi/internal/org/getOrganizationalStructureList', axiosParams, {
    _cache: true
  })
  return data
}

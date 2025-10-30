import { AjaxConfig, request } from '@oppein-component-plus/services'
import { ASSP_EUREKA } from '~/src/api/constract'

const ajax = () => new AjaxConfig()

/**
 * 获取当前用户所属事业线
 */
export async function getUserBelongClassify() {
  return await request<string[]>(ajax().get(`${ASSP_EUREKA}/assp/ucenterController/v1/getUserBelongClassify`).format('json'))
}

/**
 * ASSP当前用户所在部门信息
 */
interface ASSPAttributes {
  departmentId: string
  departmentName: string
  departmentNo: string
  departmentSuperId: string
  departmentSuperName: string
  departmentType: string
  innerTel: string
  no: string
  orgId: string
  orgName: string
  outerTel: string
  positionId: string
  positionName: string
  positionType: string
  positionTypeName: string
  shopId: string
  shopName: string
  shopNo: string
  type: string
  workPostcode: string
}
interface ASSPDepartMentInfo {
  no: string
  orderNo: string
  orgId: string
  orgName: string
  orgNo: string
  orgType: string
  parentId: string
  parentIds: string
  parentIdsName: string
}
/**
 * ASSP用户信息
 */
export interface ASSPUserInfo {
  account: string
  accountNonExpired: boolean
  accountNonLocked: boolean
  address: string
  admin: boolean
  credentialsNonExpired: boolean
  enable: boolean
  enabled: boolean
  from: string
  fullname: string
  groupId: string
  id: string
  identityType: string
  mobile: string
  sex: string
  status: number
  userId: string
  username: string
  weixin: string

  /**
   * 头像
   */
  photo: string
  /**
   * 所属部门
   */
  attributes: ASSPAttributes
  /**
   * 所属部门/所属事业部列表
   */
  attributesList: ASSPDepartMentInfo[]
  /**
   * 角色
   */
  authorities: { authority: string }[]
}

/**
 * 获取当前用户信息
 */
export async function getUserInfo(): Promise<ASSPUserInfo> {
  // @ts-ignore
  return await request<any>(ajax().get(`${ASSP_EUREKA}/assp/ucenterController/v1/getCurrentUser`).format('json').setCache())
}

/**
 * 退出登录
 * @returns
 */
export async function logout() {
  return await request(ajax().get('/oauth/logout').format('json'))
}

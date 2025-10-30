import { selfAxios } from '@src/axios/selfAxios'
import { PlatformType } from '@src/types/platformType'
import { OpResponseType } from '@src/types/responseType'

interface ReqGetUserMenuListByUserIdParams {
  userId: string
  platformType: PlatformType
}
export interface ReqGetUserMenuListByUserIdResponseItem {
  children: null
  code: null
  delFlag: number
  endPeriod: null
  href: string
  icon: string
  iconColor: null
  id: string
  isShow: number
  name: string
  param: string
  parentId: string
  parentIds: string
  permission: string
  platformType: string
  remarks: string
  sort: number
  startPeriod: null
  target: string
  type: null
}
/**
 * 获取用户的所有按钮权限
 * @param params
 * @returns
 */
export async function reqGetUserMenuListByUserId(params: ReqGetUserMenuListByUserIdParams) {
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<ReqGetUserMenuListByUserIdResponseItem[]>>('/ucenterapi/uc/internal/common/getUserMenuListByUserId', {
    params,
    _cache: true
  })
  return data
}

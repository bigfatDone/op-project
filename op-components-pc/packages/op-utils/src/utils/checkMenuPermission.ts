import { reqGetCurrentUser } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { ReqGetUserMenuListByUserIdResponseItem, reqGetUserMenuListByUserId } from '@src/request/ucenterapi/uc/internal/common/getUserMenuListByUserId/get'
import { PlatformType } from '@src/types/platformType'
import { Ref, ref } from 'vue-demi'
const permissionMap: Map<string, Ref<ReqGetUserMenuListByUserIdResponseItem[]>> = new Map()
/**
 * 获取当前用户的按钮权限列表
 * @returns
 */
export async function getPermissionList(platformType: PlatformType) {
  const user = await reqGetCurrentUser()
  const menuList = await reqGetUserMenuListByUserId({ userId: user.id, platformType })
  return menuList
}
function getPermissionListSync(platformType: PlatformType): Ref<ReqGetUserMenuListByUserIdResponseItem[]> {
  const permissionList = permissionMap.get(platformType)
  if (!permissionList) {
    const mapItem = ref<ReqGetUserMenuListByUserIdResponseItem[]>([])
    permissionMap.set(platformType, mapItem)
    getPermissionList(platformType).then((m) => (mapItem.value = m))
  }
  return permissionMap.get(platformType) || ref([])
}
/**
 * 当前用户是否有某些权限
 * 可以通过getUserMenuListByUserId接口返回字段中的任意key判断，传入多个时需要全部匹配才被判断为有权限
 * @param arg
 */
export function checkMenuPermissionSync(arg: Partial<ReqGetUserMenuListByUserIdResponseItem>, userPlatformType?: PlatformType) {
  const platformType = userPlatformType || 'MTDS'
  const permissionList = getPermissionListSync(platformType)
  const argKeys = Object.keys(arg) as (keyof Partial<ReqGetUserMenuListByUserIdResponseItem>)[]
  return !!permissionList.value?.some((p) => {
    return argKeys.every((k) => p[k] === arg[k])
  })
}

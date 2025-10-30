import { reqGetCurrentUser, ReqGetCurrentUserParams, UserCO } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { ref } from '@vue/composition-api'

const currentUser = ref<UserCO | null>(null)
/**
 * 同步获取当前用户信息
 * @param arg
 * @returns
 */
export function syncGetCurrentUser(arg: ReqGetCurrentUserParams) {
  if (!currentUser.value) {
    reqGetCurrentUser(arg).then((r) => {
      currentUser.value = r
    })
  }
  return currentUser
}
/**
 * 当前用户是否拥有某个角色
 * @param arg
 * @returns
 */
export function syncCurrentUserHasRole(arg: { roleName: string } & ReqGetCurrentUserParams): boolean {
  const currentUser = syncGetCurrentUser(arg)
  const roleName = arg.roleName
  return currentUser.value?.roles.some((r) => r.roleName === roleName) ?? false
}

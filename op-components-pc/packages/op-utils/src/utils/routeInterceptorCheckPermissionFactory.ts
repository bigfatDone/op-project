import { ReqGetUserMenuListByUserIdResponseItem } from '@src/request/ucenterapi/uc/internal/common/getUserMenuListByUserId/get'
import { getPermissionList } from './checkMenuPermission'
import { NavigationGuardNext, RawLocation, Route } from 'vue-router'
import { reqGetCurrentUser } from '..'
import { UserCO } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { PlatformType } from '@src/types/platformType'
/**
 * 路由拦截器工厂，用于判断是否有权限，可以有以下方法定义页面权限
 * 根据按钮权限 路由中 meta.permissionsButton === [{permission:'LSDPreSettlementPriceBtn'}]
 * 根据用户类型限定权限，根据reqGetCurrentUser返回的user.orgId判断,1为集团用户，非1为商场用户 路由中 meta.permissionsUserType === ["oppein"]
 * @deprecated 该方法包括两种判断，不够简洁，未来将拆分成两个方法
 * @param arg
 * @returns
 */
export function routeInterceptorCheckPermissionFactory(arg: { noPermissionNextParams: RawLocation; platformType?: PlatformType }) {
  const { noPermissionNextParams, platformType = 'MTDS' } = arg
  return async (to: Route, from: Route, next: NavigationGuardNext) => {
    const { meta } = to
    let hasPermission = true
    if (meta && (meta.permissionsButton || meta.permissionsUserType)) {
      if (hasPermission && meta.permissionsButton) {
        const permissionList = await getPermissionList(platformType)
        hasPermission = permissionList.some((p) =>
          meta.permissionsButton.some((e: ReqGetUserMenuListByUserIdResponseItem) => {
            const keys = Object.keys(e) as (keyof ReqGetUserMenuListByUserIdResponseItem)[]
            return keys.every((k) => e[k] === p[k])
          })
        )
      }
      if (hasPermission && meta.permissionsUserType) {
        const user = await reqGetCurrentUser()
        if (meta.permissionsUserType === 'shop') {
          hasPermission = user.orgId !== '1'
        }
        if (meta.permissionsUserType === 'oppein') {
          hasPermission = user.orgId === '1'
        }
      }
    }
    if (hasPermission) {
      next()
    } else {
      next(noPermissionNextParams)
    }
  }
}

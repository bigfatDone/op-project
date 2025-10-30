import { selfAxios } from '@src/axios/selfAxios'
import { ResponseType } from '@src/common/responseType'

export interface ReqCheckMenuPermissionMapByConParams {
  /** 用户id */
  accountId: string
  menuPlatformType: 'MTDS'
  /** 权限标识  */
  menuPermissionList: string[]
}
/**
 * 根据 通用条件 判断是否有菜单权限(按钮类)
 * @param params
 * @returns
 */
export async function reqCheckMenuPermission(params: ReqCheckMenuPermissionMapByConParams) {
  const {
    data: { data }
  } = await selfAxios.post<ResponseType<Record<string, boolean>>>('/ucenterapi/internal/menu/checkMenuPermissionMapByCon', params)
  return data
}

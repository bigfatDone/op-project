import { reqCheckMenuPermission } from '@src/request/ucenterapi/internal/menu/checkMenuPermissionMapByCon/post'
import { reqGetCurrentUser } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { ref, Ref } from '@vue/composition-api'
import { debounce } from 'lodash'

const resultMap = new Map<string, Ref<boolean | null>>()
const requestingMap = new Map<string, Promise<boolean>>()
const resolveMap = new Map<string, (value: boolean) => void>()
const requestParams: string[] = []

const checkMenuPermissionMapByCon = async () => {
  const menuPermissionList = [...requestParams]
  requestParams.length = 0
  const user = await reqGetCurrentUser({ platformType: 'MTDS' })
  const res = await reqCheckMenuPermission({ accountId: user.id, menuPlatformType: 'MTDS', menuPermissionList })
  Object.keys(res).forEach((k) => {
    const resolve = resolveMap.get(k)
    resolveMap.delete(k)
    resolve?.(res[k])
    requestingMap.delete(k)
    const result = resultMap.get(k)
    if (result) result.value = res[k]
  })
}

const debounceReqCheckMenuPermissionMapByCon = debounce(checkMenuPermissionMapByCon, 600)

const requestPermission = (menuPermission: string, ret: Ref<null | boolean>) => {
  resultMap.set(menuPermission, ret)
  requestParams.push(menuPermission)
  const res = new Promise<boolean>((resolve, reject) => {
    resolveMap.set(menuPermission, resolve)
  })
  requestingMap.set(menuPermission, res)
  debounceReqCheckMenuPermissionMapByCon()
  return res
}

/**
 * 判断是否有该权限标识
 * 做了节流
 * @param menuPermission
 */
export async function hasMenuPermission(menuPermission: string): Promise<boolean> {
  const hasResule = resultMap.get(menuPermission)
  if (typeof hasResule?.value === 'boolean') return hasResule.value
  const hasRequesting = requestingMap.get(menuPermission)
  if (hasRequesting) return await hasRequesting
  const res = requestPermission(menuPermission, ref(null))
  return res
}
/**
 * 同步判断是否有权限标识
 * @param menuPermission
 * @returns
 */
export function syncHasMenuPermission(menuPermission: string): boolean {
  const hasResult = resultMap.get(menuPermission)
  if (hasResult !== undefined) return hasResult.value ?? false
  const ret = ref(null)
  requestPermission(menuPermission, ret)
  return ret.value ?? false
}

import { useUcPermission } from '@oppein-component-plus/hooks'
import { useUserStore } from '/@/store/modules/user.ts'

export const useUcPermissionWithAppCode = (appCode: string) => {
  const userStore = useUserStore()
  const { getMenuList } = useUcPermission(appCode, userStore.getUserId)

  return {
    getMenuList,
  }
}

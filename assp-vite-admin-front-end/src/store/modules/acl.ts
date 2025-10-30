import type { MenuData } from '@oppein-component-plus/services'
import type { AclModuleType } from '~/types/store'

/**
 * @description 权限控制模块，目前只用来管理角色权限
 */
export const useAclStore = defineStore('acl', {
  state: (): AclModuleType => ({
    admin: false,
    role: [],
    permission: [],
    menuList: [],
  }),
  getters: {
    getAdmin: (state) => state.admin,
    getRole: (state) => state.role,
    getPermission: (state) => state.permission,
    getMenuList: (state) => state.menuList,
    hasRole: (state) => (role: string | string[]) => {
      const roles = Array.isArray(role) ? role : [role]
      return roles.some((item) => state.role.includes(item))
    },
  },
  actions: {
    setFull(admin: boolean) {
      this.admin = admin
    },
    setRole(role: string[]) {
      this.role = role
    },
    setPermission(permission: string[]) {
      this.permission = permission
    },
    setMenuList(menuList: MenuData[]) {
      this.menuList = menuList
    },
  },
})

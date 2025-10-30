import { ref } from 'vue-demi'
import { request } from '@oppein-component-plus/services'
import type { MenuData } from '@oppein-component-plus/services'
import { useUserInfo } from '../use-user-info'

interface PermissionData {
  permission: string
  platformType: string
}

// 用于记录appCode对应的菜单是否已经加载
const menuDataMap = ref<Record<string, boolean>>({})
const permissionDataMap = ref<Record<string, boolean>>({})
const hrefDataMap = ref<Record<string, boolean>>({})

const menuDataWithAppCode = ref<Record<string, MenuData[]>>({})
const permissionList = ref<PermissionData[]>([])
const menuList = ref<Record<string, MenuData[]>>({})

const permissionSet = ref<Set<string>>(new Set())

export function useUcPermission(appCode: string, userId?: string) {
  const { getUserInfo } = useUserInfo(appCode, { mode: 'sync' })
  // 根据AppCode获取菜单列表, 每个数组项都传入appCode
  // 比如源数据：{href: xxxxx, params:xxxx}，转换后为{href: xxxxx, params:xxxx, appCode: xxx}
  async function getMenuList(_userId?: string) {
    let accountId
    if (_userId || userId) {
      accountId = _userId || userId
    }
    else {
      const userInfo = await getUserInfo()
      accountId = userInfo?.id
    }
    if (!menuDataMap.value[appCode]) {
      const res = await request<MenuData[], any>('GET_MENU_BY_CURRENT_USER', { platformType: appCode, accountId, treeFlag: false })
      if (res.status) {
        menuDataMap.value[appCode] = true
        menuDataWithAppCode.value[appCode] = res.data
      }
    }

    if (!menuDataWithAppCode.value[appCode]) {
      throw new Error('菜单数据为空')
    }
    if (!hrefDataMap.value[appCode] && !permissionDataMap.value[appCode]) {
      menuList.value[appCode] = []
      menuDataWithAppCode.value[appCode].forEach((item) => {
        // 获取菜单
        if (
          item.isShow === 1
          && ((item.param !== null && item.param !== '') || item.href !== '')
        ) {
          menuList.value[appCode].push(item)
        }
        hrefDataMap.value[appCode] = true
        // 获取按钮权限
        if (
          item.permission
          && item.permission !== 'view'
          && item.permission !== 'DETAILS'
          && item.platformType
        ) {
          permissionList.value.push({ permission: item.permission, platformType: item.platformType })
          permissionSet.value.add(`${item.permission}_${item.platformType}`)
        }
        permissionDataMap.value[appCode] = true
      })
    }
  }

  // 清空数据，用于切换用户时使用
  async function reset() {
    menuList.value = {}
    permissionList.value = []
    menuDataMap.value = {}
    permissionDataMap.value = {}
    hrefDataMap.value = {}
    permissionSet.value = new Set()
  }

  getMenuList()

  /**
   * 校验path是否有权限访问, (链接地址和连接参数)
   * @path 链接地址
   * @params 链接参数
   */
  function validMenuPermission(path: string, params?: string) {
    if (!menuList.value[appCode] || !path) {
      return false
    }
    return menuList.value[appCode]?.some((i) => {
      // 链接参数为空
      if (params) {
        return i.href === path && i.param === params
      }
      else {
        return i.href === path
      }
    })
  }

  /**
   * 判断权限逻辑（权限标识）
   * @code 权限标识
   * @appCode 系统唯一标识
   */
  function hasPermission(code: string | string[]) {
    if (Array.isArray(code)) {
      return code.some(c => permissionSet.value.has(`${c}_${appCode}`))
    }
    return permissionSet.value.has(`${code}_${appCode}`)
  }

  return {
    menuList,
    permissionList,
    validMenuPermission,
    hasPermission,
    reset,
  }
}

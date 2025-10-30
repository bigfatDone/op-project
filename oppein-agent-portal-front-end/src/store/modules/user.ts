import { defineStore } from 'pinia'
import { UserInfo } from '@/api/login/module/getUserInfo'
import { removeCacheToken } from '@/utils/browser'
import { useTrack } from '@/composables/useTrack'
import { getCommonlyMenuListByUserId } from '@/api/home'

import {
  getBelongClassify,
  getCurrentUserInfo,
  getOrgBelongMarketClassifyByOrgId,
  oauthLogout,
  getUserMenuListByUserId,
} from '@/api/login'
import { PermissionList } from '@/api/login/module/permissionList'
import { flattenTree, filterTree } from '@/utils/tilityFunctions'
import defaultHeadAppList from '@/constant/defaultHeadAppList.ts'
const { emitInitTrack } = useTrack()
export const useUserStore = defineStore('user', {
  state: () => ({
    userInfo: {} as UserInfo | null,
    belongClassify: [] as string[],
    buttonPermission: {} as Record<string, string[]>,
    menuList: [] as PermissionList[],
    headerAppList: [] as any[],
  }),
  getters: {
    positionName(): string {
      return this.userInfo?.positions?.[0]?.positionName ?? ''
    },
    isOppein(): boolean {
      return this.userInfo?.orgNo?.toLowerCase() === 'oppein.com'
    },
    isAgent(): boolean {
      return this.userInfo?.orgNo?.toLowerCase() !== 'oppein.com'
    },
    avatar(): string {
      return this.userInfo?.picture
        ? import.meta.env.VITE_APP_CDN + '/' + this.userInfo.picture
        : `${import.meta.env.BASE_URL}image/avator.png`
    },
  },
  actions: {
    async getLoginInfo() {
      if (!this.userInfo?.id) {
        await this.getUserInfo()
      }
      if (this.userInfo?.id) {
        emitInitTrack(this.userInfo.id)
      }
      if (this.menuList.length === 0 || Object.keys(this.buttonPermission).length === 0) {
        await this.getPermission()
      }
      await this.getHeaderAppList()
    },
    async getUserInfo() {
      const res = await getCurrentUserInfo()
      if (res.status) {
        this.userInfo = res.data
      }
      if (this.isOppein) {
        const res = await getBelongClassify()
        if (res.status) {
          this.belongClassify = res.data
        }
      } else if (this.isAgent) {
        const res = await getOrgBelongMarketClassifyByOrgId()
        if (res.status) {
          this.belongClassify = res.data.map(item => item.orgBelongMarketClassify)
        }
      }
    },
    async getPermission() {
      if (this.userInfo?.id) {
        const res = await getUserMenuListByUserId(this.userInfo.id)
        if (res.status) {
          // 获取菜单权限，这里用mtds全量的数据过滤出来云派的
          const menuList = res.data.reduce((prev, cur) => {
            if (cur.name === '云π平台' && cur.parentId === '0') {
              prev.push(cur)
            }
            return prev
          }, [] as PermissionList[])
          // 处理按钮权限
          flattenTree(menuList).forEach(item => {
            if (item.platformType && !this.buttonPermission[item.platformType]) {
              this.buttonPermission[item.platformType] = []
            }
            if (
              (item.permission &&
                item.permission !== 'view' &&
                item.permission !== 'DETAILS' &&
                item.platformType &&
                // 云派权限，既要控制菜单，又要控制按钮，但有些非智能模式的菜单又是智能模式的按钮。
                // 所以在uc配置中用系统唯一标识：app_btn 表示既是菜单又是按钮
                item.code === 'button') ||
              item.code === 'app_btn'
            ) {
              this.buttonPermission[item.platformType].push(item.permission)
            }
          })
          // 菜单过滤掉按钮的数据，只保留菜单的数据
          if (menuList[0]) {
            this.menuList = filterTree(menuList[0].children as any)
          }
        }
      }
    },
    async removeUserInfo() {
      removeCacheToken()
      sessionStorage.removeItem('user')
    },
    async logout() {
      oauthLogout()
      removeCacheToken()
      sessionStorage.removeItem('user')
    },
    isButtonPermission(code?: string, system: string = 'MTDS'): boolean {
      if (this.buttonPermission[system]) {
        const buttonLists = JSON.parse(JSON.stringify(this.buttonPermission[system]))
        return buttonLists.includes(code)
      } else {
        return false
      }
    },
    // 获取常用应用
    async getHeaderAppList() {
      getCommonlyMenuListByUserId({ userId: this.userInfo?.id as string, module: 'YUNPAI' }).then(
        res => {
          if (res.status) {
            const data = res.data
            data.forEach((element: { isCommonlyUsedApp: boolean }) => {
              element.isCommonlyUsedApp = true
            })
            const defaultList: any = defaultHeadAppList
            const env = import.meta.env.MODE
            const defaultHeadApp = defaultList[env].headerAppLis
            if (data.length === 0) {
              this.headerAppList = defaultHeadApp
            } else {
              this.headerAppList = data
            }
          }
        }
      )
    },
  },
  persist: {
    storage: sessionStorage,
  },
})

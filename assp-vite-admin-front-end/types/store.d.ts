import type { MenuData } from '@oppein-component-plus/services'
import type { ASSPUserInfo } from '~/src/api/asspUser'
declare interface AclModuleType {
  admin: boolean
  permission: string[]
  role: string[]
  menuList: MenuData[]
}

declare interface ErrorLogModuleType {
  errorLogs: any[]
}

declare interface RoutesModuleType {
  tab: {
    data: string | undefined
  }
  tabMenu: string | undefined
  activeMenu: {
    data: string | undefined
  }
  routes: any[]
  allRoutes: any[]
  breadcrumbRoutes: any[]
  routesJSON?: any[]
}

declare type DeviceType = 'mobile' | 'desktop'
declare type LanguageType = 'zh' | 'en'

declare interface SettingsModuleType {
  collapse: boolean
  color: string
  device: DeviceType
  language: LanguageType
  lock: boolean
  logo: string
  mode: string
  persistenceTab: boolean
  theme: ThemeType
  title: string
}

declare interface TabsModuleType {
  caughtRoutes: []
  visitedRoutes: any[]
}

export interface User {
  userId: string
  id: string
  [key: string]: any
}

declare interface UserModuleType {
  avatar: string
  username: string
  userInfo?: ASSPUserInfo
  belongClassify: string[]
}

declare interface TempCash {
  [key: string]: VabRouteRecord
}
declare interface TempCashModuleType {
  tempCashes: TempCash
}
declare interface elesignatureModuleType {
  eleClassifyList: any[]
  sealsList: any[]
  storePoiList: any[]
  top: number
  left: number
}

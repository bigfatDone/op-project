export interface PermissionList {
  children: PermissionList[] | null
  code: string
  delFlag: number
  endPeriod: number
  href: string
  icon: string
  id: string
  isShow: number
  name: string
  param: string
  parentId: string
  parentIds: string
  permission: string
  platformType: string
  remarks: string
  sort: number
  startPeriod: number
  target: string
  type: string
}

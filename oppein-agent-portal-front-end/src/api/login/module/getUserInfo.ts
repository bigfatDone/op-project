export interface ReqParams {
  platformType: string
}

export interface UserInfo {
  mainUserId: string
  id: string
  name: string
  account: string
  mobile: string
  address: string
  orgId: string
  orgNo: string
  orgName: string
  shopId: null | string | string
  shopName: null | string | string
  shopNo: null | string | string
  region: null | string | string
  globalId: string
  mtdsUserId: string
  userName: string
  marketId: string
  marketNo: string
  marketName: string
  shopCode: null | string | string
  picture: null | string | string
  departments: {
    departmentId: string
    departmentParentId: string
    departmentName: string
    departmentNo: string
    departmentType: string
    orgType: string
  }[]

  positions: {
    positionId: string
    positionName: string
    positionType: string
  }[]

  roles: {
    roleId: string
    roleCode: string
    roleName: string
    systemCode: string
  }[]
}

export interface MarketClassify {
  departmentId: null | string
  id: null | string
  mainVice: null | string
  orgBelongClassifyId: string
  orgBelongClassifyName: string
  orgBelongDepartmentId: string
  orgBelongDepartmentName: string
  orgBelongMarketClassify: string
  orgBelongMarketClassifyName: string
  orgId: string
  shopId: null | string
  userId: null | string
}

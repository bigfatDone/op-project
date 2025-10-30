import { get, post } from '@/utils/http'
import { ReqParams, UserInfo, MarketClassify } from './module/getUserInfo'
import { wxConfig } from './module/wxConfig'
import { PermissionList } from './module/permissionList'

export const getCurrentUserInfo = (params: ReqParams = { platformType: '' }) =>
  get<UserInfo>('/ucenterapi/uc/internal/common/getCurrentUser', params)

export const getBelongClassify = () =>
  get<string[]>('/assp-portal-eureka/assp/ucenterController/v1/getUserBelongClassify', {})

export const getOrgBelongMarketClassifyByOrgId = () =>
  get<MarketClassify[]>(
    '/assp-portal-eureka/assp/ucenterController/v1/getOrgBelongMarketClassifyByOrgId',
    null
  )

// 退出登录
export const oauthLogout = () => get('/oauth/logout', {})

// 构造oauth2授权的url连接
export const wxworkAuthorizationUrl = (options: wxConfig) =>
  post('/appcenter/anonymous/wx/cp/oauth2/authorizationUrl', options)

// 第三方授权登录
export const thirdPartyLoginApi = (params: {
  tpPlatform: string
  tpPlatformId: string
  tpAuthCode: string
}) =>
  post<{ token: string }>('/oauth/thirdParty/login', params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  })

export const getUserMenuListByUserId = (
  accountId: string,
  platformType = 'MTDS',
  rangeLimitGroupAccountFlag = false
) =>
  post<PermissionList[]>('/ucenterapi/internal/menu/listMenuOfFilterRangeByAccount', {
    accountId,
    platformType,
    rangeLimitGroupAccountFlag,
  })
// 获取当前主用户下账号列表
export const getUserQueryAccountPosition = () =>
  get('/ucenterapi/internalMtdsWeb/user/queryAccountPosition', {})

// 切换当前登录账号
export const userSwitchPosition = (data: Object) =>
  post('/ucenterapi/internalMtdsWeb/user/switchPosition', data)

// 获取当前主用户下商场信息列表
export const getUserQueryAccountOrg = () =>
  get('/ucenterapi/internal/account/selectMainUserOrgList', {})

// 发送验证码
export const sendSmsCode = (data: Object) =>
  post('/ucenterapi/anonymous/internal/common/sendSmsCode', data)

// 判断当前手机号是否存在飞书账号
export const checkExistByMobile = (data: Object) =>
  get('/ucenterapi/anonymous/feishu/checkExistByMobile', data)

// MTDS账号申请接口
export const applyFeishuAccount = (data: Object) =>
  post('/ucenterapi/anonymous/userLogin/applyFeishuAccount', data)

// 获取客情数据权限
export const surveyDataRightsPage = (params: { orgNo: string; pageNo: number; pageSize: number }) =>
  post('/comprehensive/surveyDataRights/pageFindByCriteria', params)

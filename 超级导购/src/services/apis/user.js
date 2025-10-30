import env from '@/utils/env'
import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 查询分页-用户搜索记录
export const selectUserSearchRecordPage = ajax().get('/crm/user/selectUserSearchRecordList')
// 保存-用户搜索记录
export const saveUserSearchRecord = ajax().post('/crm/user/saveUserSearchRecord')
// 删除-用户搜索记录
export const deleteUserSearchRecord = ajax().post('/crm/user/deleteUserSearchRecord')
// 根据uc id获取uc用户信息
export const selectAccountById = ajax().get('/ucenterapi/internal/account/selectAccountById')
// 根据 账号Id 获取账号所属营销线信息列表
export const getBelongLine = ajax().get('/ucenterapi/internal/account/selectAccountBelongMarketClassifyListById')
// 根据 账号Id 获取营销线人员的管理线别
export const selectManageLineListByRegexpAccountId = ajax().get('/ucenterapi/internal/line/selectManageLineListByRegexpAccountId')
// 根据 账号ID 获取管理线别信息列表
export const getManageLine = ajax().get('/ucenterapi/internal/line/selectManageLineListByAccountId')
// 获取事业线
export const getAllLine = ajax().get('/ucenterapi/internal/line/selectLineListByParentId')
// 获取账号登录校验信息
export const getAccountLoginVerify = ajax().get('/ucenterapi/internalMtdsWeb/login/getAccountLoginVerify')
// 检查当前登录账号下的手机号是否重复
export const checkRepeatAccountActivatedByMobile = ajax().get('/ucenterapi/internalMtdsWeb/login/checkRepeatAccountActivatedByMobile')
// 账号激活
export const updateAccountActivatedStatus = ajax().post('/ucenterapi/internalMtdsWeb/login/updateAccountActivatedStatus')
// 获取手机号登录校验信息手机号登录未激活账号列表
export const getMobileLoginVerify = ajax().get('/ucenterapi/internalMtdsWeb/login/getMobileLoginVerify')
// 保存手机号登录未激活账号列表
export const getMobileInactivatedListSave = ajax().post('/ucenterapi/internalMtdsWeb/login/updateMobileActivatedStatus')
// 排行榜列表
export const getRankList = ajax().get('/superguide/ranking/list')
// 查询小程序登录控制参数
export const getControlParams = ajax().get('/superguide/anonymous/frontEnd/getControlParams')
// 账号申请审批结果详情(白名单)
export const getAccountApprovalDetail = ajax().get('/ucenterapi/anonymous/internalMtdsApp/approval/{approvalId}/detail')
// 账号失效/禁用触发短信提醒对应组织商场管理员
export const sendAccountDisabledMsgToAdmin = ajax().post('/superguide/anonymous/sendMsgToAdmin')
// 根据用户id 查询个人积分信息
export const getIntegralUserPoints = ajax().get('/pointscenter/points/getUserPoints')
// 根据用户id 查询个人积分记录
export const pageIntegralCriteriaQuery = ajax().post('/pointscenter/points/record/pageCriteriaQuery')
// 根据用户id 查询是否推荐官
export const getReferralExists = ajax().get('/crm/referral/advocate/exists')
// 获取客户基本信息
export const getCustomercenter = ajax().post('/customercenter/customer/get')

// 保存用户自定义列表字段 - 此处用来保存用户常用菜单
export const saveUserColumn = ajax().post('/mtdsbase/userColumn/saveUserColumn')
// 查看用户自定义列表字段 - 此处用来查询用户常用菜单
export const selectUserColumn = ajax().get('/mtdsbase/userColumn/selectUserColumn')
// 	查看用户的自定义列表字段(多条) - 此处用来查询用户常用菜单
export const selectUserColumnList = ajax().post('/mtdsbase/userColumn/selectUserColumnList')

// 获取软件未支付允许访问的页面白名单 及 功能(不vip遮罩)白名单
export const getSoftwarePayPageWhiteList = ajax().get(
  `${env.ossUrl}/MTDS/sale-tool-frontend/softwarePay/superguide-white-list.json?t=${new Date().getTime()}`
)

// 客户应用信息查询
export const fetchIdentityInfo = ajax().post('/customercenter/customer/fetchIdentityInfo')
// 授权公众号平台应用信息
export const authSnInfo = ajax().post('/customercenter/platformIdentity/authSnInfo')

// 获取设计师等级
export const pageFindByCriteria = ajax().post('/comprehensive/designer/level/pageFindByCriteria')

// 开通账号
export const userThirdPartyPage = ajax().post('/superguide/userThirdParty/apply/permission/page')

// 确定开通账号
export const userThirdPartyconfirmOpen = ajax().post('/superguide/userThirdParty/apply/confirmOpen')

// #region 酷家乐收费判定模块接口
// 注册酷家乐账号
export const KJLRegister = ajax().post('/superguide/kujiale/register')
// 校验当前酷家乐账号状态
export const checkKJLAccount = ajax().get('/superguide/kujiale/account/check')
// 获取当前酷家乐token
export const currentKJLToken = ajax().get('/superguide/kujiale/token')
// 申请开通酷家乐会员
export const KJLApplyOpen = ajax().post('/superguide/userThirdParty/apply/insert')
// #endregion

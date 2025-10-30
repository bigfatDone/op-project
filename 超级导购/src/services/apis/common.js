/**
 * Created by Zyy.
 * User: zouyingyang@qq.com
 * Date: 2022/6/26
 * Time: 09:12
 * Desc:
 */

import Ajax from '../convertors/ajax-config'
import env from '@/utils/env'

const ajax = (config) => new Ajax(config)

// 用户行为数据上报
export const biCollector = ajax()
  .setHeaders({
    appCode: env.appCode,
    subAppCode: env.subAppCode
  })
  .post('/collections/anonymous/bi/collector')

// 校验弱密码
export const checkAccountSimplePassword = ajax().get('/ucenterapi/internal/common/checkAccountSimplePassword')
// 修改个人密码需要登录后修改
export const resetMobilePassword = ajax().post('/ucenterapi/internal/common/modifyAccountMobilePassword') // 重置手机密码
export const resetPassword = ajax().post('/ucenterapi/internal/common/modifyAccountPassword') // 重置账号密码
// 账号修改手机号(校验账号手机号重复性)
export const checkRepeatModifyAccountByMobile = ajax().get('/ucenterapi/internal/common/checkRepeatModifyAccountByMobile')
export const modifyAccountMobile = ajax().post('/ucenterapi/internal/common/modifyAccountMobile') // 账号修改手机号

// 手机号：密码、短信登录接口
export const login = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .post('/oauth/mobile/login')

// 根据 主用户ID 绑定第三方
export const bindThirdParty = ajax().post('/ucenterapi/internal/thirdParty/bindThirdParty')

// 根据 主用户ID 解绑第三方
export const unbindThirdPartyByMainUserId = ajax().post('/ucenterapi/internal/thirdParty/unbindThirdPartyByMainUserId')

// 第三方授权登录
export const thirdPartyLogin = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .post('/oauth/thirdParty/login')

// 授权获取用户手机号信息(code方式)
export const getUserPhoneNumberByCode = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .get('/appcenter/anonymous/wx/ma/user/getUserPhoneNumberByCode')

// 验证码获取
export const getVerifyCode = ajax()
  .setBase(env.authCenter)
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .get('/oauth/verifyCode')
// 发送手机号验证码
export const sendSmsCode = ajax().post('/ucenterapi/anonymous/internal/common/sendSmsCode')
// 判断账号异常情况
export const getAccountStatus = ajax().get('/superguide/anonymous/judgeAccount')

// 获取当前主用户下账号列表
export const queryAccountPosition = ajax()
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .get('/ucenterapi/internalMtdsWeb/user/queryAccountPosition')

// 切换当前登录账号
export const switchPosition = ajax().post('/ucenterapi/internalMtdsWeb/user/switchPosition')

// 获取用户信息
export const getCurrentUser = ajax().get('/ucenterapi/internal/common/getCurrentUser')

// 城市选择，白名单接口
export const findCityListAnonymous = ajax().get('/portal/anonymous/getMyCityList')

// 获取字典层级列表
export const selectDictMapByCon = ajax().post('/ucenterapi/internal/dict/selectDictMapByCon')

// 查询账号菜单列表,默认树状结构
export const getListMenuByAccount = ajax().post('/ucenterapi/internal/menu/listMenuOfFilterRangeByAccount')

// 查询账号菜单列表
export const ucMenuList = ajax().get('/superguide/app/ucMenuList')

// 查询账号菜单权限，多个查询
export const ucMenuListPost = ajax().post('/superguide/app/ucMenuListPost')

// 根据 用户Id、菜单平台类型、菜单链接 判断是否有菜单
export const checkUserMenuToPost = ajax().post('/ucenterapi/internal/menu/checkUserMenuToPost')

// 根据 组织ID 获取组织品牌品类信息列表:所属营销线-所属经销部-所属线
export const getOrgBrandListByOrgId = ajax().get('/ucenterapi/internal/org/getOrgBrandListByOrgId')

// 获取线别信息列表(树形)
export const selectLineTreeList = ajax().get('/ucenterapi/internal/line/selectLineTreeList')

// 生成微信小程序二维码
export const qrCodeCreate = ajax().post('/appcenter/anonymous/wx/ma/qrCode/create')

// 根据scene获取内容
export const getQrCodeContent = ajax().get('/appcenter/anonymous/wx/ma/qrCode/content')

// 阿里云oss相关 ---- start

// 获取OSS临时令牌
export const getOssToken = ajax().get('/attachment/attachment/ossToken')
// 获取OSS临时令牌（写）
export const getOssTokenW = ajax().get('/attachment/attachment/ossToken/private/w')
// 获取private url
export const getPrivateSignedUrl = ajax().get('/crm/attachment/getPrivateSignedUrl')
// 阿里云oss相关 ---- end

// 获取C端微信用户信息
export const getCustomerWeixinInfo = ajax().get('/customercenter/anonymous/auth/getCurrentCustomer')

// 互动轨迹上报
export const addInteractTrail = ajax().post('/behaviorcenter/behavior/trace/create')

// 获取用户所属事业线
export const selectOrgBelongMarketClassifyListByOrgId = ajax().get('/ucenterapi/internal/org/selectOrgBelongMarketClassifyListByOrgId')

// 查询虚拟门店所关联的实体门店信息
export const getShopPhysicalInfoVoByFictitiousId = ajax().get('/ucenterapi/uc/internal/shop/getShopPhysicalInfoVoByFictitiousId')

// 获取用户所在商场的门店(根据 通用条件 获取虚拟门店信息列表)
export const getFictitiousShopListByConToPost = ajax().post('/ucenterapi/internal/shop/getFictitiousShopListByConToPost')

// 根据坐标转换成地址
export const coordinateToAddress = ajax().get('https://restapi.amap.com/v3/geocode/regeo')

// 获取商场公司信息
export const getMarketCompanyInformation = ajax().get('/ucenterapi/internalMtdsWeb/market/getMarketCompanyInformation')

// 根据 通用条件 获取账号信息列表 http://10.10.1.244:3000/project/264/interface/api/53206
export const selectAccountListByIdList = ajax().post('/ucenterapi/internal/account/selectAccountListByIdList')

// 根据 通用条件 获取用户信息列表
export const getUserPageListByConToPost = ajax().post('/ucenterapi/internal/user/getUserPageListByConToPost')

// 获取跨商场导购列表
export const getUserListByRegionForMiniProgram = ajax().post('/ucenterapi/uc/internal/user/getUserListByRegionForMiniProgram')

// 选择省份与城市
export const getRegionListByPidToAnonymous = ajax().get('/ucenterapi/anonymous/internal/region/getRegionListByPidToAnonymous')

// 获取地区详情
export const getRegionByIdToAnonymous = ajax().get('/ucenterapi/anonymous/internal/region/getRegionByIdToAnonymous')

// 根据 用户Id 获取用户品牌品类信息列表
export const getBrandListByUserId = ajax().get('/ucenterapi/internal/brand/getBrandListByUserId')

// 根据 组织Id 获取组织品牌品类信息列表
export const getBrandListByOrgId = ajax().get('/ucenterapi/internal/brand/getBrandListByOrgId')

// 获取小程序域名配置
export const getDomainInfo = ajax().get('/appcenter/wx/ma/getDomainInfo')

// 根据 行政区划Pid 获取行政区划信息列表
export const getRegionListByPid = ajax().get('/ucenterapi/internal/region/getRegionListByPid')

// 获取所有品牌品类的列表
export const getAllBrandOrCategoryListToTree = ajax().get('/ucenter/api/ucenter/brandCategory/getAllBrandOrCategoryListToTree.json')

// 获取事业线
export const getDictExtendListByConToPost = ajax().post('/ucenterapi/internal/dict/selectDictExtendListByType')

// 获取session信息
export const getWxSession = ajax().get('/appcenter/anonymous/wx/ma/user/getSession')

// pc扫码登录 - start
// 扫码
export const loginQrCodeScan = ajax()
  .setBase(env.authCenter)
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .post('/oauth/loginQrCode/{uuid}/scan')
// 授权登录
export const loginQrCodeAuthorize = ajax().setBase(env.authCenter).post('/oauth/loginQrCode/authorize')
// 取消授权
export const loginQrCodeCancel = ajax()
  .setBase(env.authCenter)
  .setHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
  })
  .post('/oauth/loginQrCode/{uuid}/cancel')
// 查看二维码
export const loginQrCodeShow = ajax().setBase(env.authCenter).get('/oauth/loginQrCode/{uuid}/show')

// 支付相关 -获取微信订单
export const getWxPayment = ajax().get('/payment/public/cashier/wechat/wechatMiniProgram')

// 分享 - 获取各模块分享海报的标题头部及分享话术等
export const getSharePosterDetail = ajax().get('/superguide/anonymous/shareposter/{module}')

// 根据 通用条件 获取组织品牌品类信息列表
export const getOrgBrandListByConToPost = ajax().post('/ucenterapi/internal/org/getOrgBrandListByConToPost')

// 分享 - 获取各模块分享海报的标题头部及分享话术等
export const getPosterInfo = ajax().get(
  'https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/miniprogram/userCenter/member-v2/activity/lottery/poster/{module}.json?t=2'
)

// 白名单校验商场编码
export const judgeOrgNo = ajax().get('/superguide/anonymous/judgeOrgNo/{orgNo}')
// 白名单获取UC岗位类型列表
export const getPositionList = ajax().get('/superguide/anonymous/dict/getPositionList')
// 白名单获取商场下的门店列表
export const getShopList = ajax().get('/superguide/anonymous/getShopList/{orgNo}')
// 白名单获取可申请的账号名
export const getValidAccount = ajax().get('/superguide/anonymous/getValidAccount/{orgNo}/{defaultAccount}')
// 白名单申请账号
export const applyAccount = ajax().post('/superguide/anonymous/applyAccount')
// 申请账号提交
export const addOrganizationalApproval = ajax().post('/ucenterapi/anonymous/internalMtdsApp/approval/addOrganizationalApproval')
// 白名单	获取门店岗位ID
export const getPositionId = ajax().get('/superguide/anonymous/getPositionId/{shopId}/{positionType}')

// 	查询是否已读状态-当前登录人
export const getCommonReadStatus = ajax().get('/crm/common/read/get')

//     根据 获取 字典关联层级-品牌品类关联层级信息列表 （树形）
export const getDictHierarchyTreeListByBrandAndCategory = ajax().get('/ucenterapi/internal/dict/getDictHierarchyTreeListByBrandAndCategory')

// 下载文件
export const download = ajax().get('/mcs/anonymous/file/download')

// 获取空间字典
export const getUCDictCOTreeListByCode = ajax().get('/mtdsbase/internal/cache/getUCDictCOTreeListByRegexpLeftCode')

// 获取空间模板 - 根据服务单
export const getOrderSpaceTempList = ajax().get('/crm/orderSpace/querySpaceTemp')

// 臻惠家装项目信息
export const getInfoZhhome = ajax().get('/crm/zhhome/project/info')
// 同步客户到臻惠家装
export const getSyncZhHome = ajax().get('/crm/customer/syncZhHome')

// 查询权限
export const getAuthDataList = ajax().get('/superguide/authData/get')

// 短链访问记录上报
export const shortlinkVisit = ajax().get('/personalcenter/shortlink/visit')

// 创建短链接地址
export const createShortUrl = ajax().post('/shorturl/createShortUrl')

import Ajax from '../convertors/ajax-config'
import env from '@/utils/env'

const ajax = (config) => new Ajax(config)

// 获取基础用户信息
export const getPromotionUserInfo = ajax().post('/sr-promotion/promotion/user/fetchUserInfo')

// 获取权限
export const getOrgAccountRoleType = ajax().get('/sr-promotion/promotion/activity/getOrgAccountRoleType')

// 设置登录
export const getOrCreate = ajax().put('/sr-promotion/anonymous/promotion/user/getOrCreate?code={code}')

// 获取活动列表
export const getBusinessUserAvailableActivityList = ajax().post('/sr-promotion/promotion/activity/getBusinessUserAvailableActivityList')

// 发布活动
export const publicActivity = ajax().get('/sr-promotion/backend/promotion/activity/publicActivity')

// 删除活动
export const deleteActivity = ajax().get('/sr-promotion/backend/promotion/activity/deleteActivity')

// 结束活动
export const finishActivity = ajax().get('/sr-promotion/promotion/activity/finishActivity')

// 获取模板列表
export const getActivityTemplateList = ajax().post('/sr-promotion/promotion/activity/getActivityTemplateList')

// 引用模板
export const initActivityByTemplate = ajax().get('/sr-promotion/promotion/activity/initActivityByTemplate')

// 获取单报名单售卡活动详情
export const getMobileActivity = ajax().get('/sr-promotion/promotion/activity/getMobileActivity')

// 查询特约商户号
export const fetchOrgReceiptBrandCategoryList = ajax().get('/sr-promotion/backend/promotion/activity/auth/fetchOrgReceiptBrandCategoryList')

// 保存单报名单售卡活动详情
export const saveActivityBase = ajax().post('/sr-promotion/backend/promotion/activity/saveActivityBase')

// 搜索经销商
export const findAgencyItem = ajax().post('/sr-promotion/promotion/app/agencyItem/findAgencyItem')

// 本地活动搜索经销商
export const findAgencyItemList = ajax().post('/sr-promotion/promotion/app/org/findAgencyItemList')

// 获取经销商的admin和线上带单对接人
export const getOrgAdminAndDispatcher = ajax().get('/sr-promotion/backend/promotion/activity/auth/getOrgAdminAndDispatcher')

// 获取首页页面配置
export const getActivityUi = ajax().get('/sr-promotion/backend/promotion/activity/ui/getActivityUi')

// 生成海报次数统计
export const generatePoster = ajax().get('/sr-promotion/promotion/userActivityAccount/generatePoster')

// 生成小程序跳转链接
export const generateShortLink = ajax().post('/sr-promotion/anonymous/wechat/generateShortLink')

// ------------- 活动后台接口 -------------

// 小程序获取用户信息
export const getActivityAccountInfo = ajax()
  .put('/sr-promotion/promotion/user/getActivityAccountInfo')
  .setHeaders({ 'content-type': 'application/x-www-form-urlencoded' })

// 根据用户uid获取用户信息
export const getUserInfoByUid = ajax().get('/sr-promotion/promotion/user/getUserInfo')

// 内品牌员工注册B端账号
export const businessUserSignup = ajax().post('/sr-promotion/promotion/businessUser/businessUserSignup')

// 获取用户是否关注了公众号
export const isSubscribe = ajax().get('/sr-promotion/anonymous/promotion/user/isSubscribe')

// 获取简易活动信息
export const getSimpleActivityInfo = ajax().get('/sr-promotion/promotion/activity/getSimpleActivityInfo')

// 获取活动可报名品牌品类列表 入参：activityId
export const getActivitySignUpBrandCategoryList = ajax().get('/sr-promotion/promotion/activity/getActivitySignUpBrandCategoryList')

// 获取我的公告
export const getMyNoticeList = ajax().post('/sr-promotion/user/promotion/notice/getMyNoticeList')

// 写入公告已读
export const insertNoticeLog = ajax().post('/sr-promotion/user/promotion/notice/insertNoticeLog')

// 获取公告详情
export const getNotice = ajax().get('/sr-promotion/user/promotion/notice/getNotice')

// 获取活动总览数据
export const getUserAction = ajax().get('/sr-promotion/promotion/statistics/getUserAction')

// 获取导航栏统计数据
export const getStatistics = ajax().post('/sr-promotion/promotion/businessUserAchievement/getStatistics')

// 报表列表
export const getExcelList = ajax().get('/sr-promotion/promotion/export/getReportBaseItemList')

// 报表导出
export const getReportExcelList = ajax().post('/sr-promotion/promotion/export/getReportExcelList')

// 获取虚拟数据
export const getActivityVirtualData = ajax().get('/sr-promotion/virtualData/getActivityVirtualData')

// 设置虚拟数据
export const addOrUpdateVirtualData = ajax().post('/sr-promotion/virtualData/addOrUpdateVirtualData')

// 获取活动经销商管理员列表
export const findOrgManagerList = ajax().post('/sr-promotion/promotion/activity/auth/findOrgManagerList')
// 更新活动经销商管理员列表
export const updateOrgManagerList = ajax().post('/sr-promotion/promotion/activity/auth/updateOrgManagerList')

export const kpi = {
  addKpiTask: ajax().post('/sr-promotion/promotion/kpi/addKpiTask'), // 添加
  updateKpiTask: ajax().post('/sr-promotion/promotion/kpi/updateKpiTask'), // 更新
  deleteKpiTask: ajax().get('/sr-promotion/promotion/kpi/deleteKpiTask'), // 删除
  getKpiTaskInfoList: ajax().get('/sr-promotion/promotion/kpi/getKpiTaskInfoList'), // 获取列表
  getKpiConfigById: ajax().get('/sr-promotion/promotion/kpi/getKpiConfigById'), // 获取详情
  getMarketClassifyList: ajax().get('/sr-promotion/promotion/activity/getMarketClassifyList'), // 获取活动参与事业线
  getKpiTaskDetailsById: ajax().get('/sr-promotion/promotion/kpi/getKpiTaskDetailsById'), // 获取任务数据统计详情
  getKpiTaskerListById: ajax().get('/sr-promotion/promotion/kpi/getKpiTaskerListById'), // 获取任务数据统计事业线列表
  getKpiTaskByAccountId: ajax().get('/sr-promotion/promotion/kpi/getKpiTaskByAccountId'), // 获取个人任务信息
  getKpiTaskConfigList: ajax().get('/sr-promotion/promotion/kpi/getKpiTaskConfigList') // 获取个人任务列表
}

export const product = {
  findBrandCategoryByActivityId: ajax().get('/sr-promotion-backend/backend/promotion/category/findBrandCategoryByActivityId'), // 获取活动品牌品类

  /* 直播商品 */
  getLiveProductList: ajax().get('/sr-promotion/promotion/liveShow/product/findByActivityId'), // 获取直播商品列表
  updateLiveProduct: ajax().post('/sr-promotion/promotion/liveShow/product/update'), // 编辑直播商品
  shelvesLiveProduct: ajax().post('/sr-promotion/promotion/liveShow/product/shelves'), // 上下架直播商品
  showPrice: ajax().post('/sr-promotion/promotion/liveShow/product/showPrice'), // 直播商品显示价格
  updateBatch: ajax().post('/sr-promotion/promotion/liveShow/product/updateBatch'), // 批量修改直播商品
  sortLiveProduct: ajax().post('/sr-promotion/promotion/liveShow/product/move'), // 直播商品排序
  recommend: ajax().post('/sr-promotion/promotion/liveShow/product/recommend'), // 直播商品推荐
  getLiveConfig: ajax().get('/sr-promotion/promotion/liveShow/config/findByActivityId'), // 获取直播配置
  cleanChannelChat: ajax().get('/sr-promotion/promotion/liveShow/config/cleanChannelChat'), // 清空直播评论区
  /* 直播商品 */

  /* 售卡商品 */
  getActivityCardPageList: ajax().post('/sr-promotion/promotion/app/activityCard/getActivityCardPageListAdmin'), // 获取售卡列表
  sortCard: ajax().post('/sr-promotion/promotion/app/activityCard/sortCardAdmin'), // 排序
  updateActivityCardShelves: ajax().post('/sr-promotion/promotion/app/activityCard/updateActivityCardShelvesAdmin'), // 上下架
  fetchCardPriceDetail: ajax().get('/sr-promotion/promotion/app/activityCard/fetchCardPriceDetailAdmin'), // 获取详情
  addOrUpdateActivityCard: ajax().post('/sr-promotion/promotion/app/activityCard/addOrUpdateActivityCardAdmin'), // 保存详情
  getActivityCardInfo: ajax().get('/sr-promotion/promotion/app/activityCard/getActivityCardInfo'), // 获取售卡详情
  /* 售卡商品 */

  /* 助力秒杀 */
  fetchHelpSeckillProductList: ajax().get('/sr-promotion/promotion/app/helpSeckillProduct/fetchHelpSeckillProductListAdmin'), // 获取列表
  moveHelpSeckill: ajax().post('/sr-promotion/promotion/app/helpSeckillProduct/moveAdmin'), // 排序
  banHelpSeckillProducts: ajax().post('/sr-promotion/promotion/app/helpSeckillProduct/banHelpSeckillProductsAdmin'), // 下架
  groupHelpSeckillProducts: ajax().post('/sr-promotion/promotion/app/helpSeckillProduct/groupHelpSeckillProductsAdmin'), // 上架
  fetchHelpProductDetail: ajax().get('/sr-promotion/promotion/app/helpSeckillProduct/fetchProductDetailAdmin'), // 获取详情
  saveHelpSeckillProduct: ajax().post('/sr-promotion/promotion/app/helpSeckillProduct/saveHelpSeckillProductAdmin'), // 保存详情
  /* 助力秒杀 */

  /* 秒杀 */
  fetchSeckillProductList: ajax().get('/sr-promotion/promotion/app/seckillProduct/fetchSeckillProductListAdmin'), // 获取列表
  moveSeckillProduct: ajax().post('/sr-promotion/promotion/app/seckillProduct/moveAdmin'), // 排序
  banSeckillProducts: ajax().post('/sr-promotion/promotion/app/seckillProduct/banSeckillProductsAdmin'), // 下架
  groupSeckillProducts: ajax().post('/sr-promotion/promotion/app/seckillProduct/groupSeckillProductsAdmin'), // 上架
  fetchSeckillProductDetail: ajax().get('/sr-promotion/promotion/app/seckillProduct/fetchProductDetailAdmin'), // 获取详情
  saveSeckillProduct: ajax().post('/sr-promotion/promotion/app/seckillProduct/saveSeckillProductAdmin'), // 保存详情
  /* 秒杀 */

  /* 拼团 */
  getGroupPurchaseProductList: ajax().post('/sr-promotion/promotion/app/groupPurchase/getGroupPurchaseProductListAdmin'), // 获取列表
  changeGroupPurchaseProductShelves: ajax().post('/sr-promotion/promotion/app/groupPurchase/changeGroupPurchaseProductShelvesAdmin'), // 上下架
  saveGroupPurchase: ajax().post('/sr-promotion/promotion/app/groupPurchase/saveGroupPurchaseAdmin'), // 保存详情
  /* 拼团 */

  /* 优惠券 */
  getActivityCouponPageList: ajax().get('/sr-promotion/promotion/activity/coupon/getActivityCouponPageListAdmin'), // 获取列表
  sortActivityCoupon: ajax().post('/sr-promotion/promotion/activity/coupon/sortActivityCouponAdmin'), // 排序
  updateActivityCouponShelvesBatch: ajax().post('/sr-promotion/promotion/activity/coupon/updateActivityCouponShelvesBatchAdmin'), // 上下架
  addOrUpdateActivityCoupon: ajax().post('/sr-promotion/promotion/activity/coupon/addOrUpdateActivityCouponAdmin') // 保存详情
  /* 优惠券 */
}
export const live = {
  updateLiveAppointment: ajax().get('/sr-promotion/promotion/customerUser/updateLiveAppointment'), // 更新直播预约状态
  userViewLiveShowAction: ajax().get('/sr-promotion/promotion/liveShow/userViewLiveShowAction'), // 获取直播信息
  getLiveSignInfo: ajax().get('/sr-promotion/promotion/liveShow/getLiveShowPageInfo'), // 获取直播信息
  getGoodList: ajax().get('/sr-promotion/promotion/liveShow/getLiveProductList'), // 查询直播产品
  getRecommendProduct: ajax().get('/sr-promotion/promotion/liveShow/getRecommendProduct'), // 直播推荐商品接口
  getProductDetail: ajax().get('/sr-promotion/promotion/liveShow/getProductDetail'), // 商品详情
  closeSse: ajax().get('/sr-promotion/sse/promotion/liveShow/close'), // 关闭sse连接
  getUserBaseInfo: ajax().get('/sr-promotion/promotion/user/getUserBaseInfo'), // 获取用户基础信息
  userNotify: ajax().get('/sr-promotion/promotion/liveShow/userNotify'), // 发送sse消息
  sendReward: ajax().get('/sr-promotion/promotion/liveShow/config/sendReward'), // 发送礼物
  getSystemConfigByKey: ajax().get('/sr-promotion-backend/app/promotion/systemConfig/getSystemConfigByKey'), // 获取灰度发布配置
  getProductDictionaryList: ajax().get('/sr-promotion-backend/backend/promotion/liveShow/getDictionaryList') // 获取直播商品分类字典
}

export const redPacket = {
  // 红包
  grantRedEnvelopes: ajax().post('/sr-promotion/promotion/tkRedEnvelopes/grantRedEnvelopes'), // 直播红包发放
  getGrantRedEnvelopesRecord: ajax().get('/sr-promotion/promotion/tkRedEnvelopes/getGrantRedEnvelopesRecord'), // 直播红包发放记录
  cancel: ajax().get('/sr-promotion/promotion/tkRedEnvelopes/cancel'), // 撤销红包发放
  receiveRedEnvelopesNew: ajax().get('/sr-promotion/promotion/tkRedEnvelopesReceive/receiveRedEnvelopesNew'), // 新直播红包领取接口
  getCanUsedMoney: ajax().get('/sr-promotion/promotion/activityMoney/getCanUsedMoney') // 获取可发放红包余额
}

export const promotion = {
  userActivityWithdraw: ajax().setBase(env.aiUrl).post('/sr-promotion-base/promotion/customerUser/userActivityWithdraw'), // 提现接口
  orgWithdraw: ajax().setBase(env.aiUrl).post('/sr-promotion-base/promotion/activityMoney/orgWithdraw'), // 经销商提现
  userBenefitDetail: ajax().get('/sr-promotion/promotion/userBenefitDetail/getByUserAccountId'), // 收益明细接口
  getTkTradeWithdrawalRecordPageList: ajax().post('/sr-promotion/directSales/tkTradeFlow/getTkTradeWithdrawalRecordPageList'), // 提现记录接口
  rechargePay: ajax().post('/sr-promotion/promotion/recharge/pay'), // 充值接口
  activityMoneyGetDetails: ajax().get('/sr-promotion/promotion/activityMoney/getDetails'), // 活动收入详细 & 充值详情
  activityMoneyGetOrgDetails: ajax().get('/sr-promotion/promotion/activityMoney/getOrgDetails'), // 经销商收入详细
  getWithdrawList: ajax().post('/sr-promotion/promotion/activityMoney/getWithdrawList') // 经销商提现记录
}

export const money = {
  settle: ajax().get('/sr-promotion/app/promotion/order/payment/settle'), // 商品支付结算
  getMerchantShortName: ajax().get('/sr-promotion/app/promotion/order/payment/getMerchantShortName'), // 获取服务商名称
  getOrderInfo: ajax().get('/sr-promotion/directSales/tkProductOrder/getOrderInfo'), // 获取支付订单信息
  reSettle: ajax().get('/sr-promotion/app/promotion/order/payment/reSettle'), // 订单重新支付
  fetchProductOrderStatus: ajax().get('/sr-promotion/directSales/tkProductOrder/fetchProductOrderStatus'), // 查询支付状态
  getUserMoneyInfoByUserAccountId: ajax().get('/sr-promotion/promotion/customerUser/getUserMoneyInfoByUserAccountId') // 获取提现信息 // 查询支付状态
}

// 奖品核销
export const setVerification = ajax().get('/sr-promotion/directSales/tkProductOrderItem/setVerification')

// 客户明细
export const customer = {
  getBrowseCustomerList: ajax().post('/sr-promotion/promotion/businessUserAchievement/getBrowseCustomerList'), // 获取浏览客户
  getAllSingUp: ajax().post('/sr-promotion/promotion/businessUserAchievement/getAllSingUp'), // 全部报名客户
  getSingUp: ajax().post('/sr-promotion/promotion/businessUserAchievement/getSingUp'), // 个人/裂变报名客户
  getTakeCustomerList: ajax().post('/sr-promotion/promotion/businessUserAchievement/getTakeCustomerList'), // 带客客户
  getCustomerOrderListByGuide: ajax().post('/sr-promotion/app/promotion/order/info/getCustomerOrderListByGuide'), // 报名客户明细订单列表
  getCustomerOrderListByOrderGuide: ajax().post('/sr-promotion/app/promotion/order/info/getCustomerOrderListByOrderGuide'), // 带单客户明细订单列表
  getActivityWayList: ajax().get('/sr-promotion/promotion/activity/getActivityWayList'), // 获取活动玩法
  getOneTakeGuest: ajax().post('/sr-promotion/promotion/businessUserAchievement/getOneTakeGuest'), // 获取带单客户详情
  fetchMobile: ajax().get('/sr-promotion/promotion/customerUser/fetchMobile') // 获取活动玩法
}

// 活动首页
export const home = {
  getCountInfo: ajax().get('/sr-promotion/promotion/userAction/getActivityStatisticsByActivityId'), // 获取数据统计信息 报名，分享，浏览
  getActivityCouponList: ajax().post('/sr-promotion/promotion/activity/coupon/getActivityCouponList'), // 获取优惠券列表
  getActivityCouponInfo: ajax().get('/sr-promotion/promotion/activity/coupon/getActivityCouponInfo'), // 获取优惠券详情
  getUserSeckillProductPage: ajax().get('/sr-promotion/promotion/app/seckillProduct/getUserSeckillProductPage'), // 查询限时抢购列表
  getUserHelpSeckillProductPage: ajax().get('/sr-promotion/promotion/app/helpSeckillProduct/getUserHelpSeckillProductPage'), // 查询助力秒杀列表

  getLotteryList: ajax().get('/sr-promotion/promotion/app/lottery/prize/getLotteryList'), // 获取抽奖奖品列表
  getLotteryHead: ajax().get('/sr-promotion/promotion/app/lottery/prizeHead/getLotteryHead'), // 获取抽奖页面信息接口
  getLotteryAssistantItem: ajax().get('/sr-promotion/promotion/app/lottery/lotteryAssistant/getLotteryAssistantItem'), // 获取抽奖助力对象
  getLotteryNum: ajax().post('/sr-promotion/promotion/app/lottery/prizeLog/getLotteryNum'), // 获取抽奖次数
  getWinnerList: ajax().get('/sr-promotion/promotion/app/lottery/prizeLog/getWinnerList'), // 获取中奖名单

  getGroupPurchaseProductVOList: ajax().get('/sr-promotion/promotion/app/groupPurchase/getGroupPurchaseProductVOList'), // 获取拼团商品列表
  getUserAccountListByActionType: ajax().post('/sr-promotion/promotion/customerUser/getUserAccountListByActionType') // 查询参与动作类型的用户列表
}

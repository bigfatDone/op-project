import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// #region 云闪付
// 保存补贴信息
export const subsidyOrderSave = ajax().post('/subsidy/subsidy/order/save')
// 更新补贴单类目信息
export const subsidyOrderUpdateItemList = ajax().post('/subsidy/subsidy/order/updateItemList')
// 保存企业补贴信息
export const subsidyOrderEnterpriseSave = ajax().post('/subsidy/subsidy/order/enterprise/save')

// 查询补贴单详情
export const getSubsidyOrderInfo = ajax().get('/subsidy/subsidy/order/info')

// 查询补贴单列表
export const getSubsidyOrderList = ajax().get('/subsidy/subsidy/order/list')

// 查询补贴单列表-分页
export const selectSubsidyOrderMarketPage = ajax().get('/subsidy/subsidy/order/selectSubsidyOrderMarketPage')

// 发起退款
export const subsidyOrderRefundStart = ajax().post('/subsidy/subsidy/order/refund/start')

// 删除记录
export const subsidyOrderDelete = ajax().delete('/subsidy/subsidy/order/delete/{id}')

// 失效记录
export const subsidyOrderInvalid = ajax().get('/subsidy/subsidy/order/invalid')

// 国补活动列表(用户可参与的活动)
export const subsidyOrderActivityList = ajax().get('/subsidy/activity/selectUserActivityList')

// 国补活动列表(用户可参与活动+历史已参与活动)
export const subsidyHistoryActivityList = ajax().get('/subsidy/subsidy/order/selectHistoryActivityList')

// 获取国补活动详情
export const getSubsidyActivityInfo = ajax().get('/subsidy/activity/info')

// 获取企补套餐列表
export const getSubsidyActivityPackageDiscountList = ajax().get('/subsidy/activity/package/discount/list')

// 获取国补家电列表
export const getSubsidyJiddianList = ajax().get('/subsidy/activity/product/list')
export const checkRelationCustomer = ajax().get('/subsidy/subsidy/order/checkRelationCustomer')

// 国补活动类目列表
export const getSubsidyCategoryList = ajax().get('/subsidy/activity/category/list')

// 保存送货单记录
export const deliveryOrderSave = ajax().post('/subsidy/subsidy/order/deliveryOrder/save')

// 保存安装图
export const saveInstallPic = ajax().post('/subsidy/subsidy/order/receiveOrder/saveInstallPic')

// 保存送货单佐证图
export const saveProofPic = ajax().post('/subsidy/subsidy/order/deliveryOrder/saveProofPic')

// 查询发票
export const subsidyOrderInvoiceGet = ajax().get('/subsidy/subsidy/order/invoice/get')
// 查询发票
export const subsidyOrderGetAuditFileDetail = ajax().get('/subsidy/subsidy/order/getAuditFileDetail')

// #endregion 云闪付

// #region 电商
// 电商政府补贴客户分页查询
export const getEcCustomerPage = ajax().post('/crm/subsidy/order/ecommerce/selectCustomerPage')

// 查询服务号关联的拍付单列表
export const getPurchaseOrder = ajax().get('/crm/purchaseOrder/listByServiceId')

// 保存-电商客户
export const saveEcommerce = ajax().post('/subsidy/subsidy/order/save/ecommerce')

// 查询补贴单详情
export const getSubsidyOrderInfoEc = ajax().get('/subsidy/subsidy/order/ecommerce/info')

// 拍付单核销详情
export const getVerificationInfo = ajax().get('/crm/purchaseOrder/{id}/verificationInfo')

// #endregion 电商

// #region 补贴订单标志申请登记
// 分页查询申请单
export const subsidyApplyOrder = ajax().post('/subsidy/subsidy/order/reg/page')

// 批量创建申请单
export const subsidyApplySave = ajax().post('/subsidy/subsidy/order/reg/saveBatch')

// 查询分页列表（区别selectSubsidyOrderMarketPage无权限）
export const subsidyApplySelect = ajax().get('/subsidy/subsidy/order/selectPage')

// 查询申请单列表
export const subsidyRegOrderList = ajax().post('/subsidy/subsidy/order/reg/list')

// #endregion 补贴订单标志申请登记

// 账单查询
export const subsidyPayBillPage = ajax().get('/subsidy/pay/bill/page')
// 获取可提现金额、冻结金额
export const selectBalanceByOrgId = ajax().get('/subsidy/pay/alloc/selectBalanceByOrgId')
// 提现
export const submitMerCashout = ajax().post('/subsidy/pay/alloc/submitMerCashout')
// 查询提现记录
export const getCashoutPage = ajax().get('/subsidy/pay/alloc/cashout/page')
// 查询信息 返回金额单位为 分
export const subsidyPayBillCount = ajax().get('/subsidy/pay/bill/getTotalAmount')

// 保存合同信息
export const saveContractInfo = ajax().post('/subsidy/subsidy/order/saveContractInfo')

// 保存验收函记录
export const receiveOrderSave = ajax().post('/subsidy/subsidy/order/receiveOrder/save')

// 保存外包装图
export const savePackagePicture = ajax().post('/subsidy/subsidy/order/savePackagePicture')

// 保存家电验收安装图
export const saveReceiveInstallPic = ajax().post('/subsidy/subsidy/order/saveReceiveInstallPic')

// 	保存送货图
export const saveDeliverOrderInstallPic = ajax().post('/subsidy/subsidy/order/saveDeliverOrderInstallPic')

// 发起支付
export const subsidyOrderPay = ajax().post('/subsidy/subsidy/order/pay/start')

/**
 * 待提现国补订单列表
 *   POST /receipt/withdraw/subsidyOrder/page
 *   接口ID：293077933
 *   接口地址：https://app.apifox.com/link/project/5340964/apis/api-293077933
 * */
export const receiptWithdrawSubsidyOrderPage = ajax().post('/subsidy/receipt/withdraw/subsidyOrder/page')

/**
 * 保存提现单
 *   POST /receipt/withdraw/save
 *   接口ID：293076280
 *   接口地址：https://app.apifox.com/link/project/5340964/apis/api-293076280
 * */
export const receiptWithdrawSave = ajax().post('/subsidy/receipt/withdraw/save')

// 企补查询默认进件申请信息

export const getDefaultApplyInfo = ajax().get('/subsidy/pay/alloc/merchant/apply/getDefaultApplyInfo')

// 查询客户电子合同-作废电子合同 - 国补
export const subsidyCancelEContract = ajax().post('/subsidy/econtract/cancelEcontract')

/**
 * 更换签约手机号码
 *   POST /subsidy/order/tel/updateCustomerTel
 *   接口ID：329176403
 *   接口地址：https://app.apifox.com/link/project/5340964/apis/api-329176403
 * */
export const subsidyOrderTelUpdateCustomerTel = ajax().post('/subsidy/subsidy/order/tel/updateCustomerTel')

/**
 * 查询最新的签约手机号码
 *   GET /subsidy/order/tel/getSignCustomerTel
 *   接口ID：329176404
 *   接口地址：https://app.apifox.com/link/project/5340964/apis/api-329176404
 * */
export const subsidyOrderTelGetSignCustomerTel = ajax().get('/subsidy/subsidy/order/tel/getSignCustomerTel')

// 更新类目规格信息
export const subsidyOrderUpdateCategorySpecInfo = ajax().post('/subsidy/subsidy/order/updateCategorySpecInfo')

// 国补订单提交集团审核
export const subsidyOrderSubmitGroupAudit = ajax().post('/subsidy/subsidy/order/submitGroupAudit')

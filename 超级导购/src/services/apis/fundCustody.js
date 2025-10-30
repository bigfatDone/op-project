import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// #region 资金托管客户

// 查询资金托管客户列表
// export const fundCustomerList = ajax().get('/mtds-fund-escrow/fund/customer/list')
export const fundCustomerPage = ajax().post('/mtds-fund-escrow/fund/customer/page')

// 收款计划模版
export const planListTemplate = ajax().get('/mtds-fund-escrow/fund/plan/template/get')

// 新增资金托管客户
export const fundCustomerAdd = ajax().post('/mtds-fund-escrow/fund/customer/save')
// 修改资金托管客户
export const fundCustomerUpdate = ajax().post('/mtds-fund-escrow/fund/customer/update')

// 删除资金托管客户
export const fundCustomerDelete = ajax().post('/mtds-fund-escrow/fund/customer/delete')

// 查询资金托管客户详情
export const fundCustomerDetail = ajax().get('/mtds-fund-escrow/fund/customer/info')

// 更新某一期收款计划的说明
export const fundCustomerReceiptUpdate = ajax().post('/mtds-fund-escrow/fund/customer/receipt/update')
// 更新某一期验收放款计划的说明
export const fundCustomerCheckUpdate = ajax().post('/mtds-fund-escrow/fund/customer/check/update')
// 更新某一期收款计划的附件
export const fundCustomerReceiptUploadFile = ajax().post('/mtds-fund-escrow/fund/customer/receipt/receiptUploadFile')

// 退回托管资金
export const refundTransfer = ajax().post('/mtds-fund-escrow/fund/customer/refund/refundTransfer')
// 查询线上可退款的金额
export const queryRefundOnlineAmount = ajax().get('/mtds-fund-escrow/fund/customer/refund/queryRefundOnlineAmount')
// 创建退款计划
export const createRefund = ajax().post('/mtds-fund-escrow/fund/customer/refund/createRefund')

//查询当前商场的商户信息
export const queryMerchantNo = ajax().post('/mtds-fund-escrow/union/merchant/queryMerchantNo')

// #endregion

// #region 资金托管-提现
export const fundDetailPage = ajax().post('/mtds-fund-escrow/fund/detail/page')
// 查询余额
export const fundQueryUserBalance = ajax().get('/mtds-fund-escrow/fund/merchant/queryUserBalance')
// 提现
export const fundCashoutAmount = ajax().post('/mtds-fund-escrow/fund/merchant/cashoutAmount')
// 提现记录列表
export const fundCashoutPage = ajax().get('/mtds-fund-escrow/fund/merchant/cashout/page')
// #endregion

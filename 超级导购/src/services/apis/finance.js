import Ajax from '../convertors/ajax-config'

const ajax = (config) => new Ajax(config)

// 获取服务号发票列表
export const selectReceiptBillsList = ajax().get('/mtds-finance/receiptBills/selectReceiptBillsList')
// 获取服务号收款列表
export const getInternalReceiptList = ajax().post('/mtds-finance/internal/receipt/list')
// 查询款项单详情
export const selectReceiptInfo = ajax().get('/mtds-finance/receipt/selectReceiptInfo')

// 根据服务号ID获取广分电子发票列表
export const selectEinvoiceByServiceId = ajax().get('/mtds-finance/einvoice/getInvoiceByServiceId')
// 根据ID查询电子发票详情
export const selectEinvoiceDetail = ajax().get('/mtds-finance/einvoice/detail')

// 收款查询抽奖机会
export const selectServiceLuckydrawInfo = ajax().get('/mtds-finance/receipt/selectServiceLuckydrawInfo')

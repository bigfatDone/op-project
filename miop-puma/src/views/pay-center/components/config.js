export const notifyType = [
  { value: 'CALLBACK', label: '回调' },
  { value: 'EVENT', label: '事件' },
]

export const wxChannelTypeList = [
  { value: 'CHANNEL_WX_NATIVE', label: '微信原生扫码支付' },
  { value: 'CHANNEL_WX_JSAPI', label: '微信公众号支付' },
  { value: 'CHANNEL_WX_MINIAPP', label: '微信小程序支付' },
  { value: 'CHANNEL_WX_APP', label: '微信APP支付' },
  { value: 'CHANNEL_WX_MWEB', label: '微信H5支付' },
  { value: 'CHANNEL_WX_ENTPAY', label: '企业红包' },
]

export const bpmChannelTypeList = [
  { value: 'CHANNEL_BPM_CHARGE', label: 'bpm费用' },
  { value: 'CHANNEL_BPM_SUBSIDY', label: 'bpm补贴' },
]

export const serviceWxChannelTypeList = [
  { value: 'CHANNEL_WX_NATIVE_SP', label: '微信原生扫码支付(服务商)' },
  { value: 'CHANNEL_WX_JSAPI_SP', label: '微信公众号支付(服务商)' },
  { value: 'CHANNEL_WX_MINIAPP_SP', label: '微信小程序支付(服务商)' },
  { value: 'CHANNEL_WX_APP_SP', label: '微信APP支付(服务商)' },
  { value: 'CHANNEL_WX_MWEB_SP', label: '微信H5支付(服务商)' },
]

export const serviceUPChannelTypeList = [
  { value: 'CHANNEL_UNION_PAY_ONLINE', label: '银联在线支付' },
  { value: 'CHANNEL_UNION_PAY_OFFLINE', label: '银联线下POS机支付' },
]

export const businessChannelTypeList = [
  { value: 'ALIPAY', label: '支付宝' },
  { value: 'WX', label: '微信' },
  { value: 'WX_SP', label: '微信服务商' },
  { value: 'UP_ONLINE', label: '银联在线支付' },
  { value: 'UP_OFFLINE', label: '银联线下支付' },
]

export const channelTypeList = [
  ...wxChannelTypeList,
  ...serviceWxChannelTypeList,
  ...serviceUPChannelTypeList,
  ...bpmChannelTypeList,
]

export const channelStatus = [
  { value: 'DELETE', label: '停止使用' },
  { value: 'DEFAULT', label: '使用中' },
]

export const orderTypeList = [
  { value: 'payOrder', label: '支付订单查询' },
  { value: 'refundOrder', label: '退款订单查询' },
  { value: 'wxworkHongBao', label: '企微红包查询' },
]

export const transferOrderTypeList = [
  { value: 'IN', label: '转入' },
  { value: 'OUT', label: '转出' },
]
export const billTypeList = [
  { value: 'CHARGE', label: '费用类' },
  { value: 'SUBSIDY', label: '补贴类' },
]

export const transferPayStatusList = [
  { value: 'TRANSFE_RRROR', label: '转账错误 ' },
  { value: 'CLOSED', label: '关闭' },
  { value: 'CREATED', label: '转账单创建' },
  { value: 'TRANSFERING', label: '转账中' },
  { value: 'SUCCESS', label: '转账成功' },
  { value: 'COMPLETED', label: '业务处理完成' },
  { value: 'REVOKE', label: '已撤单' },
]

export const reconcilationTypeList = [
  { value: 'DAY', label: '日对账' },
  { value: 'MONTH', label: '月对账' },
]
export const failTypeList = [
  { value: 1, label: '交易金额不匹配' },
  { value: 2, label: '交易状态不匹配' },
  { value: 3, label: '未有对应的转账订单' },
  { value: 4, label: '未有对应的bpm流程' },
]

export const reconcilationStatusList = [
  { value: 'SUCCESSS', label: '成功' },
  { value: 'FAIL', label: '失败' },
]

export const submerchantStatusList = [
  { value: 0, label: '未启用' },
  { value: 1, label: '启用' },
]
export const flowStatusList = [
  { value: 0, label: '草稿' },
  { value: 1, label: '审批中' },
  { value: 2, label: '审批通过' },
  { value: 3, label: '驳回' },
]
export const k3StatusList = [
  { value: 0, label: '未处理' },
  { value: 1, label: '处理中' },
  { value: 2, label: '失败' },
  { value: 3, label: '成功' },
]
export const settleStatusList = [
  { value: 0, label: '成功' },
  { value: 1, label: '未处理' },
  { value: 2, label: '未处理' },
  { value: 3, label: '未处理' },
]

export const ompensateTypeList = [
  { value: 'ARTIFICIAL', label: '人工手动补偿' },
  { value: 'AUTO', label: ' 系统自动补偿' },
]

export const paywayList = [
  { value: 'ONLINE', value2: 0, label: '线上' },
  { value: 'OFFLINE', value2: 1, label: ' 线下（POS机）' },
]
export const payChannelList = [
  { value: 'POS_CASH', label: 'POS机-现金支付' },
  { value: 'POS_DEPOSIT_CARD', label: 'POS机-储蓄卡刷卡' },
  { value: 'POS_CREDIT_CARD', label: 'POS机-信用卡卡刷卡' },
  { value: 'POS_VOUCHERS', label: 'POS机-抵用券支付' },
  { value: 'POS_CHECK', label: 'POS机-支票支付' },
  { value: 'POS_NO_CARD_PAY', label: 'POS机-无卡支付' },
  { value: 'POS_OTHER', label: 'POS机-其他支付' },
  { value: 'POS_POSTONG', label: 'POS机-POS通交易' },
  { value: 'POS_WX', label: 'POS机-微信支付' },
  { value: 'POS_ALIPAY', label: 'POS机-支付宝支付' },
  { value: 'POS_UNIONPAY', label: 'POS机-银联支付' },
  { value: 'ONLINE_ALIPAY_V1', label: '线上支付-支付宝V1' },
  { value: 'ONLINE_ALIPAY_V2', label: '线上支付-支付宝V2' },
  { value: 'ONLINE_WX', label: '线上支付-微信支付支付' },
  { value: 'ONLINE_YQB', label: '线上支付-壹钱包' },
  { value: 'ONLINE_QMF', label: '线上支付-全民付远程快捷' },
  { value: 'ONLINE_UNIONPAY', label: '线上支付-银联支付' },
  { value: 'ONLINE_BD', label: '线上支付-百度钱包' },
  { value: 'ONLINE_JD', label: '线上支付-京东钱包' },
  { value: 'ONLINE_SF', label: '线上支付-顺丰顺手付' },
  { value: 'UNKNOWN', label: '线上支付-UNKNOWN' },
]

export const unionPayOrderStatusList = [
  { value: '-ERROR', value2: -2, label: '支付错误' },
  { value: 'NEW_ORDER', value2: 0, label: ' 新订单' },
  { value: 'CLOSED', value2: -1, label: ' 关闭' },
  { value: 'PAYING', value2: 1, label: ' 支付中' },
  { value: 'SUCCESS', value2: 2, label: ' 支付成功' },
  { value: 'TRADE_REFUND', value2: 3, label: ' 订单退款' },
]

export const signingApplyStatus = [
  { value: 'SIGNING', label: '签约中' },
  { value: 'SIGNING_SUCCESS', label: '签约成功' },
  { value: 'AUDITING', label: '入网审核中' },
  { value: 'AUDIT_SUCCESS', label: '入网成功' },
  { value: 'AUDIT_FAIL', label: '入网失败' },
]
export const signingType = [
  { value: 'APPLY_MERCHANT', label: '申请主商户' },
  { value: 'APPLY_SUB_MERCHANT', label: '申请子商户' },
]
export const bankAcctType = [
  { value: 'PERSON', label: '个人账户' },
  { value: 'COMPANY', label: '公司账户' },
]

export const regMerType = [
  { value: '00', label: '企业商户' },
  { value: '01', label: '个人工商户' },
  { value: '02', label: '小微商户' },
  { value: '03', label: '机关事业单位或社会团体' },
  { value: '05', label: '民办非企业' },
]

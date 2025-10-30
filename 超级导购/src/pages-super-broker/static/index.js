// 中介 - 合作状态
export const cooperateStatusMap = {
  cooperating: '合作中',
  cooperate_confirming: '申请合作待确认',
  canceled: '合作取消',
  cancel_confirming: '待确认取消合作'
}

// 中介 - 客户状态
export const customerStatusMap = {
  wait_submit: '待提交',
  wait_confirm: '待接收',
  rejected: '已驳回',
  reported_order: '已报备',
  signed_contract: '已签合同',
  have_production_order: '已下单',
  installed: '已安装'
}

// 中介 - 结算状态 - settleStatus
export const settleStatusMap = {
  wait_settle: '待结算',
  wait_confirm: '待确认',
  settled: '已结算'
}

// 中介 - 结算节点 - settleNode
export const settleNodeMap = {
  reported: '已报备',
  entered_shop: '已进店',
  measured: '已量尺',
  paid_deposit: '已交定',
  signed_contract: '已签合同（定制）',
  signed_contract_decorate: '已签合同（装修）',
  have_order: '已下单',
  installed: '已安装'
}

// 中介 - 品牌 - brand
export const brandBadgeMap = {
  brand_oppein: 'OP',
  brand_oboli: 'OB',
  brand_oboni: 'ON',
  brand_baunis: 'BN',
  brand_starhomes: 'SH',
  brand_fitzcarl: 'FL',
  brand_oboladi: 'OL',
  brand_outu: 'OT',
  brand_owell: 'OW',
  brand_miform: 'MF',
  brand_baunis_starhomes: 'Bs'
}

// 中介 - 渠道模式
export const channelModeList = [
  {
    value: 1,
    label: '经纪人'
  },
  {
    value: 2,
    label: '老客户'
  },
  {
    value: 3,
    label: '设计师'
  },
  {
    value: 4,
    label: '异业'
  }
]
export const channelModeMap = {
  1: '经纪人',
  2: '老客户',
  3: '设计师',
  4: '异业'
}

export const stageNodeNameMap = {
  one_price: '按合同额',
  contract_price_ratio: '按合同额',
  contract_order_price_ratio: '按下单合同额',
  production_order_amount_ratio: '按结算额',
  total_order_count: '总报备数',
  broker_level: '中介等级',
  total_contract_price: '总合同额'
}

// 不同节点根据不用结算方式判断是否显示模式
export function showModel(item) {
  if (!item?.settleNode || !item?.settleType) {
    return false
  }
  if (['paid_deposit', 'have_order', 'installed'].includes(item.settleNode)) {
    return ['total_order_count', 'broker_level', 'total_contract_price'].includes(item.settleType)
  } else if (['signed_contract', 'signed_contract_decorate'].includes(item.settleNode)) {
    return ['one_price', 'contract_price_ratio', 'total_order_count', 'broker_level', 'total_contract_price'].includes(item.settleType)
  } else {
    return false
  }
}

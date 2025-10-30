export const orderTypeList = [
  { label: '普通', value: 'NORMAL' },
  { label: '秒杀', value: 'SNAPPED_UP' },
  { label: '下定', value: 'BOOKING' },
  { label: '套餐', value: 'COMBO' },
]
export const orderStatusList = [
  { label: '已创建', value: 'CREATED' },
  { label: '待支付', value: 'UNPAID' },
  { label: '已支付', value: 'PAIDED' },
  { label: '待发货', value: 'UNDELIVER' },
  { label: '运送中', value: 'TRANSIT' },
  { label: '待安装', value: 'UNINSTALLED' },
  { label: '已完成', value: 'COMPLETE' },
  { label: '已取消', value: 'CANCEL' },
]
export const payStatusList = [
  { label: '待支付', value: 'UNPAID' },
  { label: '已支付', value: 'PAIDED' },
  { label: '支付超时', value: 'PAIDED_TIMEOUT' },
  { label: '取消支付', value: 'PAIDED_CANCEL' },
]
export const personTypeList = [
  { label: 'C端客户', value: 'CUSTOMER' },
  { label: 'B端用户', value: 'USER' },
]

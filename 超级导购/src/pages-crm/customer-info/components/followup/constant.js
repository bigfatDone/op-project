// 跟进方式
export const followUpMethods = [
  { label: '加微信', value: 4, dateTitle: '加微信时间' },
  { label: '展厅参观', value: 1, dateTitle: '进店时间' },
  { label: '上门量尺', value: 2, dateTitle: '量尺时间' },
  { label: '样板房参观', value: 3, dateTitle: '参观时间' },
  { label: '入户家访', value: 10, dateTitle: '家访时间' },
  { label: '方案确认', value: 5, dateTitle: '方案确认时间' },
  { label: '收款', value: 7, dateTitle: '收定时间' },
  { label: '退定', value: 8, dateTitle: '退定时间' },
  { label: '复尺', value: 6, dateTitle: '复尺时间' },
  { label: '安装完工', value: 9, dateTitle: '安装时间' },
]

export const followUpMethodsAsObject = followUpMethods.reduce((acc, option) => {
  acc[option.value] = option.label
  return acc
}, {})

// 品类
export const productOptions = [
  { label: '橱柜', value: 'category_chugui' },
  { label: '衣柜', value: 'category_yigui' },
  { label: '木门', value: 'category_mumen' },
  { label: '卫浴', value: 'category_weiyu' }
]

export const categoryAsObject = productOptions.reduce((acc, option) => {
  acc[option.value] = option.label
  return acc
}, {})
// 样板房类型
export const modelHouseTypeOptions = [
  { label: '基装样板房', value: 1 },
  { label: '完工样板房', value: 2 }
]

export const modelHouseTypeAsObject = modelHouseTypeOptions.reduce((acc, option) => {
  acc[`key_${option.value}`] = option.label
  return acc
}, {})

export const FollowupMethod = {
  VISIT_SHOWROOM: 1, // 展厅参观
  CHUCHI: 2, // "上门量尺"
  VISIT_MODEL_HOUSE: 3, // "样板房参观"
  ADD_WECHAT: 4, // "加微信"
  SOLUTION_CONFORM: 5, // "方案确认"
  FUCHI: 6, // "复尺"),
  RECEIVED_DEPOSIT: 7, // "收款"
  REFUND_DEPOSIT: 8, // "退定"
  INSTALLATION_COMPLETED: 9, // "安装完工"
  HOME_VISIT: 10 // "入户家访"
}

export const ModelHouseType = {
  BASE: 1, // 基装样板房
  COMPLETED: 2 // COMPLETED
}

export const categoryName = (category) => {
  if (!category) {
    return ''
  }
  if (Array.isArray(category)) {
    return category.map((key) => categoryAsObject[key]).join('、') || ''
  }
  return (
    (typeof category === 'string' &&
      category
        .split(',')
        .map((key) => categoryAsObject[key])
        .join('、')) ||
    ''
  )
}

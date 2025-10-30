// 检查金额数字
export function isMoney(amount) {
  return /^\d+(?:\.\d{0,2})?$/.test(amount)
}

/**
 * 输入框内容格式化
 * @param value 输入框内容
 * @param type 类型 （number: 数字, int: 整数）
 * */
export function formatInput(value, type) {
  if (type === 'number') {
    value = value.replace(/[^\d^.^-]/g, '')
  }
  if (type === 'int') {
    value = value.replace(/[^\d^-]/g, '')
    if (value.length) {
      value = value[0] + value.slice(1).replace(/-/g, '')
    }
  }
  if (type === 'plusInt') {
    value = value.replace(/[^\d]/g, '')
  }
  if (type === 'price') {
    value = value.replace(/[^\d^.]/g, '')
  }
  return value
}

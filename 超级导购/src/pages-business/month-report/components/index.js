// 转换金额单位
export const handleCountUnit = (amount) => {
  // 检查金额是否为数字
  if (typeof amount !== 'number' || isNaN(amount)) {
    return amount
  }
  if (amount <= 10000) {
    return amount.toFixed(2)
  }

  amount /= 10000
  return amount.toFixed(2) + '万'
}
// 转换文字大小
export const handleTextStyle = (str) => {
  let fontSize = 32
  if (!str) {
    return fontSize
  }
  str = str.toString()
  if (str.length > 7) {
    fontSize = 24
  } else if (str.length > 5) {
    fontSize = 28
  }
  return fontSize
}

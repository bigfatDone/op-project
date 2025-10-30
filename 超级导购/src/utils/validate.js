import { Toast } from './dialog'

// 手机号码验证
export function isMobile(mobile) {
  return /^1[3-9]\d{9}$/.test(mobile)
}

// 座机或手机
export function isTel(tel) {
  return isMobile(tel) || /^0\d{2,3}-?\d{7,8}$/.test(tel)
}

// 邮箱
export function isEmail(mail) {
  return /^[a-zA-Z\d.]+@[a-z\d]+\.[a-z]{2,}$/.test(mail)
}

// 正整数
export function isInteger(num) {
  return /^[1-9]\d*$/.test(num + '')
}

// 数值
export function isNumber(num) {
  return !Number.isNaN(Number(num))
}

// 比例, 顶多配置3个
export function isRatio(str) {
  return /^\d\d{0,5}[:：]\d\d{0,5}([:：]\d\d{0,5})?$/.test(str)
}

// 只能英文或数字组成，并且英文开头
// 至少3位组成，最多20位
export function isName(name) {
  return /^[a-zA-Z][\da-zA-Z]{2,19}$/i.test(name)
}

// 表单验证
export function validate(data, formRules) {
  for (const prop in formRules) {
    const rules = formRules[prop]
    let value = data[prop]

    // 去空格
    value = typeof value === 'string' ? value.trim() : value

    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i]

      if (rule.required && !value && value !== 0) {
        Toast(rule.message, 2000)
        return false
      }

      if (
        value !== '' &&
        ((rule.mobile && !isMobile(value)) ||
          (rule.tel && !isTel(value)) ||
          (rule.email && !isEmail(value)) ||
          (rule.integer && !isInteger(value)) ||
          (rule.number && !isNumber(value)) ||
          (rule.ratio && !isRatio(value)) ||
          (rule.name && !isName(value)))
      ) {
        Toast(rule.message, 2000)
        return false
      }
    }
  }

  return true
}

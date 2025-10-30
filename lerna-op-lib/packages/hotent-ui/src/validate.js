import utils from './utils.js'
import VeeValidate, { Validator } from 'vee-validate'
import dict from './locale/validate/dict.js'

const validate = {}

validate.install = (Vue, opts = {}) => {
  let defaultConfig = {
    fieldsBagName: 'inputs',
    events: 'change|blur',
  }
  let config = { ...defaultConfig, ...opts }
  Vue.use(VeeValidate, config)

  Validator.localize(dict)

  //比较类型。1，小于:datelessthan。2，小于等于:daterangeend。3，大于:datemorethan。4，大于等于:daterangestart
  const getDatevalAndCompare = function(selfValue, targetValue, compareType) {
    let targetDate = targetValue
    if (!targetDate || !selfValue) {
      return true
    }

    let selfDate = ''
    if (selfValue && selfValue.constructor == String) {
      selfDate = selfValue
    } else if (typeof selfValue == 'object') {
      selfDate = selfValue.value
    }
    let result = false
    if (compareType == 1) {
      result = utils.dateIsBefore(selfDate, targetDate)
    } else if (compareType == 2) {
      result = utils.dateIsBefore(selfDate, targetDate, true)
    } else if (compareType == 3) {
      result = utils.dateIsBefore(targetDate, selfDate)
    } else if (compareType == 4) {
      result = utils.dateIsBefore(targetDate, selfDate, true)
    }
    return result
  }

  const datelessthan = {
    validate: (value, [otherValue]) => {
      return getDatevalAndCompare(value, otherValue, 1)
    },
  }

  const daterangeend = {
    validate: (value, [otherValue]) => {
      return getDatevalAndCompare(value, otherValue, 2)
    },
  }

  const datemorethan = {
    validate: (value, [otherValue]) => {
      return getDatevalAndCompare(value, otherValue, 3)
    },
  }
  const daterangestart = {
    validate: (value, [otherValue]) => {
      return getDatevalAndCompare(value, otherValue, 4)
    },
  }

  Validator.extend('isBefore', datelessthan)
  Validator.extend('isAfter', datemorethan)
  Validator.extend('isEnd', daterangeend)
  Validator.extend('isStart', daterangestart)
  // 日期校验
  Validator.extend('date', {
    validate: value => {
      if (!value) {
        return true
      } else {
        let dateVal = ''
        if (value.constructor == String) {
          dateVal = value
        } else if (typeof value == 'object') {
          dateVal = value.value
          if (
            !dateVal ||
            value.constructor == Date ||
            (dateVal && dateVal.constructor == Date)
          ) {
            return true
          }
        }
        var re = /^([0-9]{3}[1-9]|[0-9]{2}[1-9][0-9]{1}|[0-9]{1}[1-9][0-9]{2}|[1-9][0-9]{3})-(((0[13578]|1[02])-(0[1-9]|[12][0-9]|3[01]))|((0[469]|11)-(0[1-9]|[12][0-9]|30))|(02-(0[1-9]|[1][0-9]|2[0-8])))/g.test(
          dateVal.trim()
        )
        return re
      }
    },
  })
  // 重载veeValidate自带的确认相同验证规则，通过domName来查找关联字段。
  Validator.extend('confirmed', {
    validate: (value, [args]) => {
      if (!value) {
        return true
      }
      return value == args
    },
  })
  // 重载veeValidate自带的正则表达式校验规则，支持通过字符串传入正则表达式，并支持传入验证不通过的提示信息。
  Validator.extend('regex', {
    validate: (value, args) => {
      if (!args) return true
      if (args.constructor == Array) {
        if (args[0] && typeof args[0] == 'string') {
          return new RegExp(args[0]).test(value)
        }
      }
      if (args.constructor == Object) {
        const exp = args['exp']
        if (exp && typeof exp == 'string') {
          return new RegExp(exp).test(value)
        }
        if (exp && exp.constructor == RegExp) {
          return exp.test(value)
        }
        return true
      }
      return true
    },
  })
  // 异步校验规则
  Validator.extend('method', {
    validate: (value, args) => {
      if (!args) return true
      if (args.constructor == Array) {
        if (args[0] && typeof args[0] == 'function') {
          return args[0](value, args)
        }
      }
      if (args.constructor == Object) {
        if (args['callback'] && typeof args['callback'] == 'function') {
          return args['callback'](value, args)
        }
      }
      return true
    },
  })
  // 手机号校验
  Validator.extend('mobile', {
    validate: value => {
      if (!value) {
        return true
      } else {
        return /(^1\d{10}$)/.test(value)
      }
    },
  })
}

if (typeof window !== 'undefined' && window.Vue) {
  validate.install(window.Vue)
}

export default validate

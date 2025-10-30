import utils from './index'

export function hasOwnPropertyCall(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key)
}

export function initFieldsToArray(config) {
  let fields = Object.keys(config)
  let fieldsArr = {}
  fields.map((field) => {
    fieldsArr[`${field}Arr`] = []
  })
  return {
    fieldsArr,
    fields
  }
}
export function pushValueToFields(newVal, config) {
  let ary = []
  const { fieldsArr, fields } = initFieldsToArray(config)
  newVal.forEach((m) => {
    ary.push(m.name)
    fields.map((field) => {
      if (hasOwnPropertyCall(m, field)) {
        fieldsArr[`${field}Arr`].push(m[field])
      }
    })
  })
  return {
    ary,
    fieldsArr,
    fields
  }
}
export function getValueByConfigKeys(inst, config) {
  const { fieldsArr, fields } = initFieldsToArray(config)
  if (config) {
    // 配置了id的绑定关系，则回填到指定属性上
    fields.map((field) => {
      if (hasOwnPropertyCall(config, field)) {
        let fieldVal = utils.getValueByConfigKey(inst, config, field)
        if (fieldVal) {
          fieldsArr[`${field}Arr`] = fieldVal.split(',').trim()
        }
      }
    })
  }

  return {
    fieldsArr,
    fields
  }
}
export function setValueByConfigKeys(inst, config, fieldsArr, fields) {
  if (config) {
    fields.map((field) => {
      if (hasOwnPropertyCall(config, field)) {
        utils.setValueByConfigKey(inst, config, field, fieldsArr[`${field}Arr`].join(','))
      }
    })
  }

  return {
    fieldsArr,
    fields
  }
}
export function arrayStringSplitToObject(valAry, fieldsArr, fields) {
  let ary = []
  valAry.forEach((m, index) => {
    let item = { name: m }
    fields.map((field) => {
      if (fieldsArr[`${field}Arr`].length > index) {
        item[field] = fieldsArr[`${field}Arr`][index]
      }
    })
    ary.push(item)
  })
  return ary
}
export function objectEquals(obj1, obj2, props) {
  if (!props || props.constructor !== Array) {
    props = []
  }
  if (!obj1 || !obj2) {
    return obj1 === obj2
  }
  for (var propName in obj1) {
    if (props.length > 0 && props.indexOf(propName) === -1) {
      continue
    }
    // eslint-disable-next-line no-prototype-builtins
    if (obj1.hasOwnProperty(propName) != obj2.hasOwnProperty(propName)) {
      return false
    } else if (typeof obj1[propName] != typeof obj2[propName]) {
      return false
    }
  }
  // eslint-disable-next-line no-redeclare
  for (var propName in obj2) {
    if (props.length > 0 && props.indexOf(propName) === -1) {
      continue
    }
    // eslint-disable-next-line no-prototype-builtins
    if (obj1.hasOwnProperty(propName) != obj2.hasOwnProperty(propName)) {
      return false
    } else if (typeof obj1[propName] != typeof obj2[propName]) {
      return false
    }
    // eslint-disable-next-line no-prototype-builtins
    if (!obj1.hasOwnProperty(propName)) {
      continue
    }
    if (obj1[propName] instanceof Array && obj2[propName] instanceof Array) {
      if (!arrayEquals(obj1[propName], obj2[propName])) {
        return false
      }
    } else if (obj1[propName] instanceof Object && obj2[propName] instanceof Object) {
      if (!objectEquals(obj1[propName], obj2[propName])) {
        return false
      }
    } else if (obj1[propName] != obj2[propName]) {
      return false
    }
  }
  return true
}
export function arrayEquals(ary1, ary2) {
  if (!ary1 || !ary2) {
    return ary1 === ary2
  }

  if (ary1.length != ary2.length) {
    return false
  }

  for (var i = 0, l = ary1.length; i < l; i++) {
    if (ary1[i] instanceof Array && ary2[i] instanceof Array) {
      if (!arrayEquals(ary1[i], ary2[i])) {
        return false
      }
    } else if (ary1[i] instanceof Object && ary2[i] instanceof Object) {
      if (!objectEquals(ary1[i], ary2[i])) {
        return false
      }
    } else if (ary1[i] != ary2[i]) {
      return false
    }
  }
  return true
}
export function arrayMove(ary, part, direct) {
  direct = direct || 'down'
  if (!part || (part.constructor !== Object && part.constructor !== Array)) {
    return ary
  }
  if (part.constructor === Object) {
    part = [part]
  }
  if (direct === 'up') {
    part.forEach((m) => {
      let index = ary.indexOf(m, 1)
      if (index > 0) {
        let newAry = [...ary]
        newAry[index - 1] = ary[index]
        newAry[index] = ary[index - 1]
        ary = newAry
      }
    })
  } else if (direct === 'down') {
    for (let i = part.length - 1, m; (m = part[i--]); ) {
      let index = ary.indexOf(m, 0)
      if (index > -1 && index < ary.length - 1) {
        let newAry = [...ary]
        newAry[index + 1] = ary[index]
        newAry[index] = ary[index + 1]
        ary = newAry
      }
    }
  }
  return ary
}

export default { arrayStringSplitToObject, getValueByConfigKeys, pushValueToFields, setValueByConfigKeys, arrayEquals, arrayMove, objectEquals }

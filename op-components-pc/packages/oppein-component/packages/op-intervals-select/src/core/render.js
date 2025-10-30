import { GT, GE, LE, LT, GTLT, GELE, GTLE, GELT, INFINITE } from './constract'
export function arrayRender(array, infiniteStr) {
  let str = ''
  for (let item of array) {
    const _val = item.value || infiniteStr || INFINITE
    if (item.type === GT) {
      str += '(' + _val + ','
    } else if (item.type === GE) {
      str += '[' + _val + ','
    } else if (item.type === LT) {
      str += _val + ')'
    } else if (item.type === LE) {
      str += _val + ']'
    }
  }
  return str
}

export function objectRender(obj, infiniteStr) {
  const { type, value = [] } = obj
  // FIXME: 这里由于element-ui的el-input-number空值的时候默认是0，这里要特殊处理，左区间值如果是0，则不翻译成infinite
  const first = value[0] === 0 ? value[0] : value[0] || infiniteStr || INFINITE
  const second = value[1] || infiniteStr || INFINITE
  if (type === GT) {
    return `(${first},${second})`
  } else if (type === GE) {
    return `[${first},${second})`
  } else if (type === LT) {
    return `(${first},${second})`
  } else if (type === LE) {
    return `(${first},${second}]`
  } else if (type === GTLT) {
    return `(${first},${second})`
  } else if (type === GTLE) {
    return `(${first},${second}]`
  } else if (type === GELT) {
    return `[${first},${second})`
  } else if (type === GELE) {
    return `[${first},${second}]`
  }
}

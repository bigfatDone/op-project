import { GE, GT, LT, LE, NUMBER_RXP, INFINITE } from './constract'
let currentToken = null
let stack = []
function emit(token) {
  stack.push(token)
}

function closeTag(c) {
  if (c.match(NUMBER_RXP)) {
    currentToken.value += c
    return closeTag
  } else if (c === ')') {
    currentToken.type = LT
    emit(currentToken)
    return data
  } else if (c === ']') {
    currentToken.type = LE
    emit(currentToken)
    return data
  } else {
    return closeTag
  }
}

function openTag(c) {
  if (c.match(NUMBER_RXP)) {
    currentToken.value += c
    return openTag
  } else if (c === '(') {
    currentToken.type = GT
    return openTag
  } else if (c === '[') {
    currentToken.type = GE
    return openTag
  } else if (c === ',') {
    emit(currentToken)
    currentToken = {
      type: '',
      value: ''
    }
    return closeTag
  } else {
    return openTag
  }
}

function data(c) {
  if (c === '(' || c === '[') {
    currentToken = {
      type: '',
      value: ''
    }
    return openTag(c)
  } else {
    return data
  }
}

function toObject(array) {
  const _obj = {
    type: '',
    value: []
  }
  for (let item of array) {
    if (item.value) {
      _obj.type += item.type
    }
    _obj.value.push(item.value)
  }
  return _obj
}

function setInfinite(infiniteStr) {
  const _i = infiniteStr || INFINITE
  stack.forEach((x) => {
    if (x.value === _i) {
      x.value = ''
    }
  })
}

export function parseStr(str, infiniteStr) {
  stack = []
  let state = data
  for (const c of str) {
    state = state(c)
  }
  setInfinite(infiniteStr)
  return stack
}
export function parseStrToObj(str, infiniteStr) {
  const array = parseStr(str, infiniteStr)
  return toObject(array)
}

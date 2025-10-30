export const SIGN = {
  EQ: 'EQ',
  LIKE: 'LIKE',
  IN: 'IN',
  LTLT: 'LTLT',
  LTLE: 'LTLE',
  LELT: 'LELT',
  BETWEEN: 'BETWEEN',
  LT: 'LT',
  LE: 'LE',
  GT: 'GT',
  GE: 'GE',
}

export const setValue = (val, sign = SIGN.LIKE) => {
  return {
    value: Array.isArray(val) ? [...val] : [val],
    queryType: sign,
  }
}

export const setTableParam = tableName => {}

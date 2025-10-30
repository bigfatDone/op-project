export const obj2query = obj => {
  if (!obj || typeof obj !== 'object' || obj instanceof Array) {
    return void 0
  }
  const value = Object.entries(obj)
    .reduce((a, b) => {
      a.push(`${encodeURIComponent(b[0])}=${encodeURIComponent(b[1])}`)
      return a
    }, [])
    .join('&')
  return value ? `?${value}` : ''
}

export const query2Obj = (url, keyStrFuc) => {
  const queryObj = {}
  if (url.split('?').length > 1) {
    const queryStr = url.split('?')[1]
    if (!queryStr) return queryObj
    queryStr.split('&').forEach(item => {
      if (item && item.split('=').length > 0) {
        let [key, val] = item.split('=')
        key = keyStrFuc ? keyStrFuc(key) : key
        if (key) queryObj[key] = val || ''
      }
    })
  }
  return queryObj
}

export const getQueryVariable = (str, variable) => {
  const query = str.split('?')[1]
  if (!query) return false
  const vars = query.split('&')
  for (let i = 0; i < vars.length; i++) {
    let pair = vars[i].split('=')
    if (pair[0] == variable) {
      return pair[1]
    }
  }
  return false
}
/**
 * @param {string} url
 * @returns {Object}
 */
export function getQueryObject(url) {
  url = url == null ? window.location.href : url
  const search = url.substring(url.lastIndexOf('?') + 1)
  const obj = {}
  const reg = /([^?&=]+)=([^?&=]*)/g
  search.replace(reg, (rs, $1, $2) => {
    const name = decodeURIComponent($1)
    let val = decodeURIComponent($2)
    val = String(val)
    obj[name] = val
    return rs
  })
  return obj
}

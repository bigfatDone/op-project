const getExecStrs = (str) => {
  const reg = /\{(.+?)\}/g
  const list = []
  let result = null
  do {
    result = reg.exec(str)
    if (result && result.length && result[1]) {
      list.push(result[1])
    }
  } while (result)
  return list
}

const filterApiUrl = (url, data) => {
  const paramsArr = getExecStrs(url)
  let newUrl = url
  if (paramsArr.length) {
    const list = Object.keys(data).map((item) => {
      return paramsArr.map((items) => {
        return item === items ? (url = url.replace(`{${item}}`, data[item])) : url
      })
    })
    newUrl = list.pop()
    newUrl = newUrl.pop()
  }
  return newUrl
}

export default {
  getExecStrs,
  filterApiUrl
}

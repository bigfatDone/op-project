export const getLabelInOptions = (val, options) => {
  let _val = val
  for (const item of options) {
    if (item.value === val) {
      _val = item.label
    }
  }
  return _val
}

export function camelToSnake(str) {
  if (!str) return str
  return str
    .replace(/([A-Z])/g, function (match) {
      return '_' + match.toLowerCase()
    })
    .toUpperCase()
}

export const getRequestConfig = function (url, gatewayPath = 'workflow', method = 'post') {
  if (gatewayPath) {
    const regex = /([^/]+)/
    const _gateway = regex.exec(url)
    url = url.replace(_gateway[0], gatewayPath)
  }
  return this()[method](url)
}

export const downloadFile = (blob, fileName) => {
  const eleLink = document.createElement('a')
  eleLink.download = fileName
  eleLink.style.display = 'none'
  eleLink.href = URL.createObjectURL(blob)
  document.body.appendChild(eleLink)
  eleLink.click()
  document.body.removeChild(eleLink)
}

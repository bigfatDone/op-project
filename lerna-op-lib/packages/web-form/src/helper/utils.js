import { Base64 } from 'js-base64'
export const getFormValueList = (from, ...selectors) =>
  [...selectors].map(s =>
    s
      .replace(/\[([^[\]]*)\]/g, '.$1.')
      .split('.')
      .filter(t => t !== '')
      .reduce((prev, cur) => prev && prev[cur], from)
  )

export const base64EncodeUrl = url => {
  return window.encodeURIComponent(Base64.encode(url))
}
export const filePreviewUrl = url => {
  return `https://fileview.oppein.com/onlinePreview?url=${base64EncodeUrl(url)}`
}

export const downloadFile = (url, name) => {
  const eleLink = document.createElement('a')
  eleLink.download = name
  eleLink.style.display = 'none'
  eleLink.setAttribute('href', url)
  // 触发点击
  document.body.appendChild(eleLink)
  eleLink.click()
  // 然后移除
  document.body.removeChild(eleLink)
}

export const downloadBlob = (blob, fileName) => {
  // 下载的文件名
  const filename = `${fileName}`
  // 创建隐藏的可下载链接
  const eleLink = document.createElement('a')
  eleLink.download = filename
  eleLink.style.display = 'none'
  // 下载内容转变成blob地址
  eleLink.href = window.URL.createObjectURL(blob)
  // 触发点击
  document.body.appendChild(eleLink)
  eleLink.click()
  // 然后移除
  document.body.removeChild(eleLink)
}

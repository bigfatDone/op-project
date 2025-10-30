/**
 * 跟业务有关的通用工具
 */
import { isFuntion } from './util'
import { encode } from 'js-base64'
import BaseURL from '@/services/baseUrl'
// 增加千分位分隔符
export const tausendstel = (number) => {
  const _number = Number(number)
  if (!Number.isNaN(_number)) {
    return _number.toLocaleString('en-US')
  } else {
    return number
  }
}

/**
 * 将扁平的一维数组数据转为树形结构
 * @param data 数组对象
 * @param id
 * @param pid
 * @param options filter: 过滤函数, sort: 排序函数
 */
export const toTree = (data = [], id, pid, options = {}) => {
  const { filter, sort } = options

  if (filter && !isFuntion(filter)) {
    console.error('filter必须是函数')
    return []
  }
  if (sort && !isFuntion(sort)) {
    console.error('sort必须是函数')
    return []
  }
  let list = data
  if (sort) {
    list.sort(sort)
  }
  const treeList = list.slice(0)
  const formartFun = (ys, json) => {
    let len = json.length
    while (len > 0) {
      len--
      let oo = json[len]
      if (ys[id] === oo[pid]) {
        ys.children = ys.children || []
        if (filter) {
          if (filter(oo)) {
            ys.children.push(oo)
          }
        } else {
          ys.children.push(oo)
        }
        if (sort) {
          ys.children.sort(sort)
        }
        json.splice(len, 1)
      }
    }
  }
  for (let item of list) {
    formartFun(item, treeList)
  }
  return treeList
}

export const base64EncodeUrl = (url) => {
  return window.encodeURIComponent(encode(url))
}

export const filePreviewUrl = (url) => {
  const path = `${BaseURL.filePreview}?url=${base64EncodeUrl(url)}`
  window.open(path)
}

export const getLabelInOptions = (val, options) => {
  let _val = val
  for (const item of options) {
    if (item.value === val) {
      _val = item.label
    }
  }
  return _val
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

export const downloadJson = (jsonStr, name) => {
  const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(jsonStr)}`
  const downloadElem = document.createElement('a')
  downloadElem.setAttribute('href', dataStr)
  downloadElem.setAttribute('download', `${name}-${new Date().valueOf()}.json`)

  document.body.appendChild(downloadElem)
  downloadElem.click()
  document.body.removeChild(downloadElem)
}
/**
 * 前端生成uuid
 * @returns
 */
export function uuid() {
  // file API
  if (window && URL && URL.createObjectURL) {
    const url = URL.createObjectURL(new Blob())
    return url.substring(url.lastIndexOf('/') + 1)
  }

  // crypto
  if (window && window.crypto) {
    const randomVal = crypto.getRandomValues(new Uint8Array(16))
    const str = Array.from(randomVal)
      .map((x) => {
        if (x < 17) {
          x = x + 16
        }
        const _v = x | 0
        return _v.toString(16)
      })
      .join('')

    return str.replace(/^(.{8})(.{4}).{1}(.{3})(.{1})(.{3})(.{12})$/, (...m) => {
      const _v = (m[4] & 0x3) | 0x8
      return `${m[1]}-${m[2]}-4${m[3]}-${_v.toString(16)}${m[5]}-${m[6]}`
    })
  }

  // math-random
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    const v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}
export const get = (from, ...selectors) =>
  [...selectors].map((s) =>
    s
      .replace(/\[([^[\]]*)\]/g, '.$1.')
      .split('.')
      .filter((t) => t !== '')
      .reduce((prev, cur) => prev && prev[cur], from)
  )

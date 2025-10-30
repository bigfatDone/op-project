import {
  ACCESS_TOKEN,
  CUSTOMER_TOKEN,
  IMAGE_SUFFIX,
  VIDEO_SUFFIX,
  CUSTOMER_SOURCE_CHANNEL,
  OBOLI_SOURCE_CHANNEL,
  OBONI_SOURCE_CHANNEL,
  USERINFO,
  OP_UC_MP_APPID,
  OP_OBOLI_MP_APPID,
  OP_OBONI_MP_APPID
} from '@/utils/_var'

import { EventBus } from '@/utils/eventBus'
import { request } from '@/services'
import { getCurrentPageParam, uniRequestPromise, getCurPage, jumpTo } from '@/utils/uniapi'
import { encode } from 'js-base64'
import AppPages from '@/libs/pages.js'
import Storage from '@/utils/storage'
import store from '@/store'
import env from '@/utils/env'
import storage from '@/utils/storage'

// -------------------------------
// 公共工具
// -------------------------------

/**
 * 获取token
 */
export function getOauth2AccessToken() {
  const accessToken = Storage.getItem(ACCESS_TOKEN)
  const customerToken = Storage.getItem(CUSTOMER_TOKEN)
  return accessToken || customerToken
}

/**
 * 同步延时
 * @param {Number} ms 延时时间
 */
export function asyncdDelay(ms = 1000) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(ms)
    }, ms)
  })
}

/**
 * 格式化手机号码...
 * @param {String} tel 手机号
 * @param {Boolean} encrypt 是否加密
 */
export function formatTel(tel, encrypt) {
  if (!isString(tel) || tel.length !== 11) {
    return tel
  }

  tel = '0' + tel
  tel = tel.replace(/(\d{4})/g, function (str, nums) {
    return nums + ' '
  })

  if (encrypt) {
    tel = tel.replace(/\s\d{4}\s/, '****')
  }

  return tel.slice(1)
}

export function fill(n) {
  return n < 10 ? '0' + n : n
}

// 格式化日期
// d: 日期
// format: 格式
export function formatDate(d, format = 'yyyy-MM-dd') {
  // yyyy(yy)-MM(M)-dd(d):HH(H) mm(m) ss(s) W
  if (isFalse(d) || Number.isNaN(d.getTime && d.getTime())) {
    return ''
  }

  // 传入字符串日期
  if (isString(d) && /^\d{4}-?\d{1,2}-?\d{1,2}/.test(d)) {
    d = new Date(d.replace(/-/g, '/'))
  }

  // 传入时间戳
  if (!Number.isNaN(+d)) {
    d = new Date(+d)
  }

  // 只传了format
  if (isString(d)) {
    format = d
    d = new Date()
  }

  d = d || new Date()
  format = format || 'yyyy-MM-dd'
  const obj = {
    yyyy: d.getFullYear(),
    yy: d.getYear(),
    MM: fill(d.getMonth() + 1),
    M: d.getMonth() + 1,
    dd: fill(d.getDate()),
    d: d.getDate(),
    HH: fill(d.getHours()),
    H: d.getHours(),
    mm: fill(d.getMinutes()),
    m: d.getMinutes(),
    ss: fill(d.getSeconds()),
    s: d.getSeconds(),
    W: ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  }
  const patts = format.match(/[a-zA-Z]+/g)
  for (let i = 0; i < patts.length; i++) {
    const prop = patts[i]
    format = format.replace(prop, obj[prop])
  }

  return format
}

// 随机数
// 随机生成指定位数数据
export function randomLen(len) {
  len = len || 8
  return Math.random()
    .toString()
    .slice(2, len + 2)
}

// -------------------------------
// 数据格式相关
// -------------------------------

// object 转换为 style
export function objectToStyle(data = {}) {
  const styles = []
  Object.keys(data).forEach((key) => {
    const props = /[A-Z]/.test(key) ? key.replace(/([A-Z])/, ($0, $1) => '-' + $1.toLowerCase()) : key
    styles.push(`${props}:${data[key]}`)
  })

  return styles.join(';')
}

// 合并对象
// target: 合并后的目标对象
// source: 需要合并的对象
export function merge(target, source, deep = false) {
  target = type(target) === 'undefined' ? {} : target

  if (!deep && Object.assign) {
    return Object.assign(target, source)
  }

  for (const prop in source) {
    if (!hasOwnProperty.call(source, prop)) {
      continue
    }

    const value = source[prop]
    if (typeof value !== typeof target[prop]) {
      target[prop] = value
      continue
    }

    // object
    if (deep && isObject(value)) {
      !isObject(target[prop]) && (target[prop] = {})
      merge(target[prop], value, deep)

      // array
    } else if (deep && isArray(value)) {
      const tempTarget = isArray(target[prop]) ? target[prop] : []
      //
      value.forEach((item, index) => {
        merge(tempTarget[index], item, deep)
      })
      target[prop] = tempTarget
      // fn, element, string, number, boolean
    } else {
      target[prop] = value
    }
  }

  return target
}

// 深度克隆
export function deepClone(obj) {
  // 对常见的“非”值，直接返回原来值
  if ([null, undefined, NaN, false].includes(obj)) {
    return obj
  }
  if (typeof obj !== 'object' && typeof obj !== 'function') {
    // 原始类型直接返回
    return obj
  }
  const o = isArray(obj) ? [] : {}
  for (const i in obj) {
    if (obj.hasOwnProperty(i)) {
      o[i] = typeof obj[i] === 'object' ? deepClone(obj[i]) : obj[i]
    }
  }
  return o
}

// -------------------------------
// 检测类型相关
// 类型，转换，克隆处理
// -------------------------------

export function type(param) {
  return Object.prototype.toString.call(param).slice(8, -1).toLowerCase()
}

// 是否 undefined
export function isUndefined(param) {
  return type(param) === 'undefined' || param === 'undefined'
}

export function isFalse(param) {
  return !param || isUndefined(param) || isNull(param) || Number.isNaN(param)
}

// 是否 null
export function isNull(param) {
  return type(param) === 'null' || param === 'null'
}

// 是否 string
export function isString(param) {
  return type(param) === 'string'
}

// 是否 number
export function isNumber(param) {
  return type(param) === 'number'
}

// 是否 function
export function isFunction(param) {
  return type(param) === 'function'
}

// 是否 空数组
export function isEmptyArr(param) {
  return isArray(param) && param.length === 0
}

// 是否是数组
export function isArray(param) {
  return Array.isArray(param) || type(param) === 'array'
}

// 是否 object
export function isObject(param) {
  return type(param) === 'object' || param instanceof Object
}

// 判断是否json
export function isJSON(str) {
  if (!str) {
    return false
  }
  if (typeof str === 'string') {
    try {
      JSON.parse(str)
      return true
    } catch (e) {
      return false
    }
  }
}

// 判断是否是整数
// 正整数 或者 负整数
// 不适合超过 15位 的数值
export function isInteger(num) {
  num -= 0
  return Math.floor(num) === num
}

// -------------------------------
// 地址，跳转处理
// -------------------------------
// 对象转query参数
export function objectToQuery(params) {
  const search = []

  for (const prop in params) {
    search.push(`${prop}=${params[prop]}`)
  }

  return search.join('&')
}

// query参数转对象
export function queryToObject(query) {
  if (!query) {
    return {}
  }

  const search = {},
    avgs = decodeURIComponent(query).split('&')

  avgs.forEach((item) => {
    const data = item.split('=')
    search[data[0]] = data[1]
  })

  return search
}

// 从字符串中获取链接
export function getStrUrl(str) {
  const reg = /(https?|http|ftp|file):\/\/[-A-Za-z0-9+&@#/%?=~_|!:,.;]+[-A-Za-z0-9+&@#/%=~_|]/g
  const strValue = str.match(reg)
  return strValue
}

/**
 * 将字符串切割成指定长度的数组
 * @param {string} str
 * @param {number} len
 * @returns Array
 */
export function splitString(str, len) {
  const result = []
  let i = 0

  if (!len || !str) {
    return []
  }

  while (i < str.length) {
    result.push(str.slice(i, i + len))
    i += len
  }

  return result
}

// 处理图片路径
// ossIsPro 是针对素材、产品专区添加的入参 这两个模块后端直接取生产的数据 所以特殊处理 补充品牌文化，技术手册，视频,活动
export function handlePath(path = '', process, ossIsPro = false) {
  if (!path) {
    // console.error('handlePath 处理路径不能为空')
    return ''
  }

  // 将部分http资源替换成https 可能会导致图片加载不出来
  if (path.includes('http') && !path.includes('https')) {
    path = path.replace('http', 'https')
  }

  // OSS路径处理
  // let ossUrl = ossIsPro ? env.ossProUrl : env.ossUrl

  // OSS路径处理 全部修改走cdn
  const ossUrl = ossIsPro ? env.ossCdnProUrl : env.ossCdnUrl

  path = path.substring(0, 4).toLowerCase() === 'http' ? path : `${ossUrl}/${path}`

  // OSS路径处理 全部修改走cdn
  path = ossPathToCdn(path)

  // 是否配置OSS图片压缩处理
  if (!process) {
    return path
  }

  const ossProcess = `x-oss-process=image/resize,w_${process}`
  // 是否为图片 图片才能配置process
  const suffix = path.split('.').pop().toLocaleUpperCase()
  if (IMAGE_SUFFIX.includes(suffix)) {
    return path.includes('?') ? `${path}&${ossProcess}` : `${path}?${ossProcess}`
  }

  return path
}

/**
 * 处理图片路径V2版本 前一版本入参不好拓展 优化第二个版本
 * @param {object} options
 * options: {
 *  path: '', // 资源路径
 *  process: '', // 阿里云返回图片width
 *  ossIsPro: false, // 是否处理为生产路径
 *  ossIsCdn: false, // 是否处理为CDN路径
 * }
 * @returns path
 */
export function handlePathV2(options = { path: '', process, ossIsPro: false, ossIsCdn: true }) {
  let path = options.path
  const { process, ossIsPro, ossIsCdn } = options
  if (!path) {
    // console.error('handlePath 处理路径不能为空')
    return ''
  }
  // 将部分http资源替换成https 可能会导致图片加载不出来
  if (path.includes('http') && !path.includes('https')) {
    path = path.replace('http', 'https')
  }

  // OSS路径处理
  let ossUrl = ossIsPro ? env.ossProUrl : env.ossUrl

  if (ossIsCdn) {
    ossUrl = ossIsPro ? env.ossCdnProUrl : env.ossCdnUrl
  }

  path = path.substring(0, 4).toLowerCase() === 'http' ? path : `${ossUrl}/${path}`

  if (ossIsCdn) {
    path = ossPathToCdn(path)
  }
  // 是否配置OSS图片压缩处理
  if (!process) {
    return path
  }

  const ossProcess = `x-oss-process=image/resize,w_${process}`
  // 是否为图片 图片才能配置process
  const suffix = path.split('.').pop().toLocaleUpperCase()
  if (IMAGE_SUFFIX.includes(suffix)) {
    return path.includes('?') ? `${path}&${ossProcess}` : `${path}?${ossProcess}`
  }

  return path
}

/**
 * @desc 浏览、点赞等数据单位处理
 * @param {String} url
 * @returns url
 */
export function handleCount(num = 0) {
  num = +num
  let count = +num
  // if (num > 999) {
  //   count = `${num.toString().slice(0, 1)}k+`
  // }
  if (num > 9999) {
    count = `${num.toString().slice(0, 1)}w+`
  }
  if (num > 99999) {
    count = '10w+'
  }
  return count
}

/**
 * @desc 将oss链接转cdn
 * @param {String} url
 * @returns url
 */
export function ossPathToCdn(url) {
  const ossUat = ['opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com', 'mtdsrestest.oppein.com']
  const ossPro = ['opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com', 'mtdsosscdn.oppein.com']
  return url.replaceAll(ossUat[0], ossUat[1]).replaceAll(ossPro[0], ossPro[1])
}

/**
 * @desc 去除URL所有的参数
 * @param {String} url
 * @returns url
 */
export function removeURLParameter(url) {
  const urlparts = url.split('?')
  if (urlparts.length >= 2) {
    url = urlparts[0]
    return url
  } else {
    return url
  }
}

/**
 * @desc 获取URL所有的参数
 * @param {String} url
 * @returns url
 */
export function getURLParameter(url) {
  const urlparts = url.split('?')
  if (urlparts.length >= 2 && urlparts[1]) {
    return queryToObject(urlparts[1])
  } else {
    return {}
  }
}

// 后补零
export function fixZeroEnd(str, n) {
  return (str + Array(n).join(0)).slice(0, n)
}

// 初始化开始时间结束时间 当前时间 - 一年前
export function initDateTime() {
  const endDate = new Date()
  const startDate = new Date().setFullYear(endDate.getFullYear() - 1)
  return { startDate: +new Date(startDate).setHours(0, 0, 0, 999), endDate: +new Date(+endDate).setHours(23, 59, 59, 999) }
}

// -------------------------------
// 埋点相关
// -------------------------------

/**
 * @param {String} routeName 路由名称
 * @param {Object} pageQuery 当前页面的 query 参数 一般在onLoad、onShow接收
 * @param {String} actionCode 行为code码
 * @desc 根据路由名称埋点
 */
export function routeNameCollector(routeName, pageQuery, actionCode = '1027') {
  const pageQueryResut = isObject(pageQuery) ? pageQuery : {}
  return new Promise((resolve) => {
    const routePage = AppPages[routeName] ? AppPages[routeName].title : routeName
    EventBus.$bi_collector.submit({
      actionCode,
      opCollectId: routePage,
      actionInfo: {
        ...pageQueryResut,
        opCollectId: routePage
      }
    })
    setTimeout(() => {
      resolve()
    }, 100)
  })
}

/**
 * @param {String} opCollectId 埋点id 全局唯一的id
 * @param {Object} pageQuery 当前页面的 query 参数 一般在onLoad、onShow接收
 * @param {String} actionCode 行为code码
 * @desc 页面id埋点方式 一般用于页面自定义埋点
 */
export function pageCollector(opCollectId, pageQuery, actionCode = '1029') {
  const pageQueryResut = isObject(pageQuery) ? pageQuery : {}
  return new Promise((resolve) => {
    EventBus.$bi_collector.submit({
      actionCode,
      opCollectId: opCollectId,
      actionInfo: {
        ...pageQueryResut,
        opCollectId: opCollectId
      }
    })
    setTimeout(() => {
      resolve()
    }, 100)
  })
}

/**
 * @param {String} opCollectId 埋点id 全局唯一的id
 * @param {Object} pageQuery 当前页面的 query 参数 一般在onLoad、onShow接收
 * @param {String} actionCode 行为code码
 * @desc 按钮点击事件id埋点方式 一般用于点击事件自定义埋点
 */
export function btnCollector(opCollectId, pageQuery, actionCode = '1029') {
  const pageQueryResut = isObject(pageQuery) ? pageQuery : {}
  return new Promise((resolve) => {
    EventBus.$bi_collector.submit({
      actionCode,
      opCollectId: opCollectId,
      actionInfo: {
        ...pageQueryResut,
        opCollectId: opCollectId
      }
    })
    setTimeout(() => {
      resolve()
    }, 100)
  })
}

// -------------------------------
// H5专用API
// -------------------------------

// 隐藏导航栏 仅H5下生效
// 主要用于嵌入别人页面自定义控制导航的
export function hideHeader() {
  /* #ifdef H5 */
  const uniPageHead = document.querySelector('uni-page-head')
  uniPageHead && uniPageHead.remove()
  /* #endif */
}

// 隐藏导航栏返回按钮 仅H5下生效
export function hideHeaderBackBtn() {
  /* #ifdef H5 */
  const uniPageHead = document.querySelector('uni-page-head .uni-page-head-hd')
  uniPageHead && uniPageHead.remove()
  /* #endif */
}

// 是否存在导航栏 仅H5下生效
export function isExistHeader() {
  /* #ifdef H5 */
  const uniPageHead = document.querySelector('uni-page-head')
  return !!uniPageHead
  /* #endif */
}

// -------------------------------
// 权限相关
// -------------------------------

/**
 * @desc 判断是否存在专业能力
 * @param {Array | String} filter ['brand_oppein-category_chugui']
 * @returns {Boolean}
 */
export function judgeBrandCategory(filter) {
  const userInfo = Storage.getItem(USERINFO)
  const brandCategoryList = userInfo?.brandCategoryList || []
  let brandCategoryFilter = deepClone(filter)
  if (!isArray(brandCategoryFilter)) {
    brandCategoryFilter = [brandCategoryFilter]
  }

  return brandCategoryList.reduce((prev, next) => {
    const { brand, category } = next
    if (filter.includes(`${brand}-${category}`)) {
      prev = true
    }
    return prev
  }, false)
}

/**
 * @desc 判断是否存在某个或某几个角色
 * @param {Array | String} filter ['SALE-TOOL-GROUP-YBAN']
 * @returns {Boolean}
 */
export function judgeRole(roles) {
  if (!roles && !roles.length) {
    return false
  }
  const userInfo = Storage.getItem(USERINFO)
  const roleList = userInfo?.roleList || []
  let rolesFilter = deepClone(roles)
  if (!isArray(rolesFilter)) {
    rolesFilter = [rolesFilter]
  }

  return roleList.reduce((prev, next) => {
    const { code } = next
    if (roles.includes(code)) {
      prev = true
    }
    return prev
  }, false)
}

// 获取当前用户的专业能力，判断是否能进入快速报价页面
export function getQuotedUrl() {
  const userInfo = Storage.getItem(USERINFO)
  const brandCategoryList = userInfo?.brandCategoryList || []
  let url = ''

  const list = brandCategoryList.filter((item) => {
    const { brand, category } = item
    return ['brand_oppein-category_chugui', 'brand_oppein-category_yigui'].includes(`${brand}-${category}`)
  })
  if (list.length === 2) {
    url = 'quoted-transition'
  } else if (list.length === 1 && list[0].category === 'category_chugui') {
    url = 'quoted-home'
  }
  return url
}
// -------------------------------
// 权限相关
// -------------------------------

/**
 * @param {*} data 扁平结构的权限数据
 * @returns 返回 原有数据:permissionList、hrefMap对象：hrefMapData、permissionMap对象：permissionMapData
 * 如有需要可自行拓展
 */
export function handleMenuPermission(data = []) {
  return data.reduce(
    (prev, next) => {
      prev.permissionList.push(next)
      if (next.href) {
        prev.hrefMapData[next.href] = next
      }
      if (next.permission) {
        prev.permissionMapData[next.permission] = next
      }
      return prev
    },
    { permissionList: [], hrefMapData: {}, permissionMapData: {} }
  )
}

/**
 *
 * @param {Number} length
 * @param {Number} perch
 * @returns Number
 * @desc flex op-flex-between布局下取占位数量
 * 为了达到以下效果
 * | x x x | x x x | => | x x x | x x x |
 * | x x x | x x x | => | x x x | x x x |
 * |   x   | x   x | => | x     | x x   |
 */
export function getFlexPerchLength(length, perch) {
  let len = 0
  if (length % perch > 0) {
    len = perch - (length % perch || perch)
  } else {
    len = 0
  }
  return len
}

/**
 *
 * @param {*} scene
 * @returns
 * @desc 根据scene获取参数
 */
export function getQrCodeContent(scene) {
  return new Promise(async (resolve) => {
    if (!scene) {
      console.error('getQrCodeContent scene 不存在')
      return resolve({})
    }
    try {
      const { status, message, data } = await request('common/getQrCodeContent', { scene }, { hasToast: false })
      if (!status) {
        console.error('getQrCodeContent', message)
        return resolve({})
      }
      // 将 data.originalScene 反序列化处理 不为JSON字符串时直接返回data.originalScene
      let originalScene = data?.originalScene
      try {
        originalScene = JSON.parse(originalScene)
      } catch (error) {
        console.info('getQrCodeContent originalScene不是JSON字符串', originalScene)
      }
      return resolve(originalScene)
    } catch (error) {
      console.error('getQrCodeContent error', error)
      return resolve({})
    }
  })
}

/**
 *
 * @param {Objrct} shareData 分享的参数
 * @param {Boolean} isGenerateQrcode 是否为生成二维码 默认false
 * @desc 处理分享模块的公共参数
 */
export function handleShareCommonData(data, isGenerateQrcode = false, brandOptions) {
  const shareData = data && isObject(data) ? deepClone(data) : {}
  const userInfo = Storage.getItem(USERINFO)

  const isOboli = brandOptions?.isOboli || ''
  const isOboni = brandOptions?.isOboni || ''
  let sourceChannel = CUSTOMER_SOURCE_CHANNEL
  isOboli && (sourceChannel = OBOLI_SOURCE_CHANNEL)
  isOboni && (sourceChannel = OBONI_SOURCE_CHANNEL)

  // TODO 前端暂时不拦截 由后端处理
  // // 集团用户不带mtdsUserId
  // let mtdsUserId = userInfo?.id || ''
  // let saleOrgId = userInfo?.orgId || ''
  // if (saleOrgId === '1') {
  //   mtdsUserId = ''
  //   saleOrgId = ''
  //   delete shareData.mtdsUserId
  //   delete shareData.saleOrgId
  // }
  // 集团用户不带mtdsUserId
  const mtdsUserId = shareData?.mtdsUserId || userInfo?.id || ''
  const saleOrgId = shareData?.saleOrgId || userInfo?.orgId || ''
  const commonData = {
    // 来源标识
    sourceChannel,
    // 导购ID
    mtdsUserId,
    // 商场ID
    saleOrgId,
    // 待跳转应用
    toApplication: shareData?.toApplication || 'op-uc-mp',
    // 跳转应用来源
    fromApplication: 'sale-tool'
  }
  if (isGenerateQrcode) {
    // 是否展示名片
    commonData.showShareHead = 'yes'
    delete commonData.fromApplication
  }
  // TODO 待处理
  delete shareData.image
  if (shareData.keepTitle) {
    delete shareData.keepTitle
  } else {
    delete shareData.title
  }
  delete shareData.topTitle
  return {
    ...commonData,
    ...shareData
  }
}

/**
 *
 * @param {Array} arr 需查找的字典集合
 * @param {key} key 子集的键位
 * @param {value} val 子集的值
 * @param {label} label 返回值
 * @returns
 * @desc 根据数组中某个子集指定字段的值返回子集,方便字典取值,只返回找到的第一个子集
 */
export function getSubsetFromArray(arr, key, val, label = '') {
  let newObj = null
  const newArr = arr.filter((item) => {
    if (item[key] === val) {
      return true
    }
    return false
  })
  if (newArr.length >= 1) {
    newObj = newArr[0]
    if (newObj && label) {
      return newObj[label]
    }
    return newObj
  }
  return false
}
/**
 *
 * 将扁平的一维数组数据转为树形结构
 * @param {Array} data 数组对象
 * @param {String} id 当前id[key]
 * @param {String} pid 父id[key]
 * dataToTree(data, 'id', 'pid')
 */
export function dataToTree(data, id, pid) {
  const list = data && Array.isArray(data) ? data : []
  const treeList = list.slice(0)
  const formartFun = (ys, json) => {
    let len = json.length
    while (len > 0) {
      len--
      const oo = json[len]
      if (ys[id] === oo[pid]) {
        if (!ys.children || !Array.isArray(ys.children)) {
          ys.children = []
        }
        ys.children.push(oo)
        json.splice(len, 1)
      }
    }
  }
  for (const item of list) {
    formartFun(item, treeList, true)
  }
  return treeList
}

/**
 * 从数组中随机截取指定条数
 * @param {number} num 截取条数
 * @param {array} arr 来源数据
 * @returns 结果集
 */
export function getRangArr(arr, num = 10) {
  const ar = JSON.parse(JSON.stringify(arr))
  const newArr = []
  const rangNum = ar.length > num ? num : ar.length
  while (newArr.length < rangNum) {
    const num = Math.floor(Math.random() * ar.length)
    newArr.push(ar.splice(num, 1)[0])
  }
  return newArr
}

/**
 * 在Object中查找指定key的值
 * @param {object} obj JSON对象
 * @param {string} key key
 * @returns 结果集
 */
export function getObjectFindKey(obj, key) {
  for (const k in obj) {
    if (k === key) {
      return obj[k]
    } else if (typeof obj[k] === 'object') {
      const result = getObjectFindKey(obj[k], key)

      if (result !== undefined) {
        return result
      }
    }
  }

  return undefined
}

/**
 * 在Object中查找指定key 并且设置值
 * @param {object} obj JSON对象
 * @param {string} key key
 * @returns 结果集
 */
export function setValueToObject(obj, key, value) {
  const _obj = deepClone(obj)
  for (const k in _obj) {
    if (k === key) {
      _obj[k] = deepClone(value)
    } else if (typeof _obj[k] === 'object') {
      _obj[k] = setValueToObject(_obj[k], key)
    }
  }
  return _obj
}

/**
 * 获取object中所有的数组数据
 * @param {object} data JSON对象
 * @returns 结果集
 */
export function getArrayToObject(data) {
  if (!data) {
    return []
  }
  if (isArray(data)) {
    return data.map((item) => item)
  } else if (isObject(data)) {
    return Object.keys(data).reduce((prev, next) => {
      prev.push(...getArrayToObject(data[next]))
      return prev
    }, [])
  }
}

/**
 * 清除用户信息
 */
export function removeUserinfo() {
  // 清除token信息
  Storage.removeItem(ACCESS_TOKEN)

  // 清除用户信息
  Storage.removeItem(USERINFO)

  // 清除学习地图信息
  Storage.removeItem('studyMapList')
}

// 获取小程序二维码
export function getQrCodeCreate(query = {}, options = {}) {
  const pageParam = getCurrentPageParam()
  const isOboli = query?.isOboli === 'yes' || pageParam?.marketClassify === 'ouboli' || query?.brandCode === 'OBL'
  const isOboni = query?.isOboni === 'yes' || pageParam?.marketClassify === 'ouboni' || query?.brandCode === 'OBN'
  const limitBack = query?.limitBack
  const shareData = handleShareCommonData(query, true, { isOboli })
  // 客户喜欢模块的分享需要处理一下在个人中心打开的标识
  shareData?.shareType === 'customerFavorite' && (shareData.shareType = 'caseList')
  // 目前导购工具只跳转到个人中心 二维码跳转到个人中心的都需要打开首页再跳转
  let sharePage = 'pages/discover/Find'
  let _appId = OP_UC_MP_APPID

  const shareConfig = {
    // 案例 案例需要跳转到首页 再跳转到详情
    case: {
      pathOboli: 'pages/ouboli/caseInfoPlugin/Index',
      pathOboni: 'pages-sale-tool/case/info/index'
    },
    customerFavorite: {
      pathOboli: 'pages/ouboli/home/Index',
      pathOboni: 'pages/main/home/index'
    },
    material: {
      pathOboli: 'pages-common/mcs-article-detail/index',
      pathOboni: 'pages-common/mcs-article-detail/index'
    },
    'sale-tool-activity': {
      pathOboli: 'pages-common/mcs-article-detail/index',
      pathOboni: 'pages-common/mcs-article-detail/index'
    },
    'sale-tool-video': {
      pathOboli: 'pages/ouboli/caseInfoPlugin/pages-video/video/index',
      pathOboni: 'pages-sale-tool/video/video/index'
    },
    product: {
      pathOboli: 'pages/ouboli/caseInfoPlugin/good-things/detail-ouboli',
      pathOboni: 'pages-sale-tool/good-things/detail'
    },
    'house-case': {
      path: 'pages/saleTool/pages-case/house-case/details'
    }
  }
  const _shareData = (query?.shareType && shareConfig[query?.shareType]) || null

  if (isOboli) {
    _appId = OP_OBOLI_MP_APPID
    sharePage = (_shareData && _shareData?.pathOboli) || null
    switch (limitBack) {
      case 'CMS_DECORATE_SMALL_CLASS':
        sharePage = 'pages/ouboli/case/ClassifyList'
        shareData.columnId = process?.env?.VUE_APP_NODE_ENV_TYPE?.toLowerCase() === 'pro' ? '1555383116955910145' : '1552569458782208001'
        shareData.title = '装修话题'
        break
      case 'TEMPLATE_CASE':
      case 'CMS_MEIJIAGUAN':
        sharePage = 'pages/ouboli/case/Index'
        break
      case '720':
        sharePage = `pages/ouboli/case/Index`
        shareData.toApplication = 'ihome-mp'
        // shareData.hideFootMenu = 'yes'
        break
      default:
    }
    shareData.toApplication = 'ihome-mp'
  }
  if (isOboni) {
    _appId = OP_OBONI_MP_APPID
    sharePage = (_shareData && _shareData?.pathOboni) || 'pages/main/find/index'
    query?.fromPage === 'findpage' && (sharePage = 'pages/main/find/index')
    shareData.toApplication = 'ouboni-mp'
  }

  // const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
  // console.info(`%c生成水印二维码 跳转应用： ${isOboli ? '欧铂丽门户小程序' : '会员中心小程序'}`, consoleStyle)
  // console.info(`%c生成水印二维码 sharePage： ${sharePage}`, consoleStyle)
  // console.info(`%c生成水印二维码 extraData： ${objectToQuery(shareData)}`, consoleStyle)
  // console.info(`%c生成水印二维码 extraData： ${JSON.stringify(shareData)}`, consoleStyle)

  const originalScene = JSON.stringify(shareData)
  const data = {
    encrypt: true,
    appid: _appId,
    page: sharePage,
    originalScene,
    envVersion: env.envVersion,
    width: 500,
    autoColor: false,
    isHyaline: false,
    lineColorR: 1,
    lineColorG: 1,
    lineColorB: 1,
    ...options
  }
  // 接口文档 http://10.10.1.244:3000/project/43/interface/api/3946
  return request('common/qrCodeCreate', data).then((res) => {
    return res.data || { qrcodeUrl: '' }
  })
}
// 生成水印数据
export const getOssWatermark = () => {
  const userInfo = Storage.getItem(USERINFO)
  const watermarkText = (userInfo.orgId === '1' ? 'oppein' : userInfo.orgNo) + '@' + userInfo.account
  const textBase64 = 'text_' + repalceCode(`${watermarkText}`)
  // 铺满、x,y间距、透明度、旋转
  const watermarkProcess = '?x-oss-process=image/watermark'
  const textStyle = textBase64 + ',' + 'fill_1,padx_50,pady_50,t_7,rotate_330'
  return watermarkProcess + ',' + textStyle
}

// 水印处理
export async function handleWatermark({ path, watermarkImage, text = '扫码看更多' }) {
  const _path = removeURLParameter(handlePath(path))
  const _text = !text ? '扫码看更多' : text
  // 判断是否OSS链接 是则用OSS处理水印
  const pathIsOss = getPathIsOss(_path)
  if (!pathIsOss) {
    return _path
  }
  const watermarkOssPath = await handleOssWatermark(_path, watermarkImage, _text)
  return watermarkOssPath
}
// 处理阿里云OSS水印格式
export async function handleOssWatermark(path, watermarkImage, watermarkText) {
  const _path = path
  if (!watermarkImage) {
    return _path
  }
  const imageInfo = await uniRequestPromise({
    url: `${_path}?x-oss-process=image/info`
  })
  const _imageWidth = imageInfo?.ImageWidth?.value || 0
  const _imageHeight = imageInfo?.ImageHeight?.value || 0
  const _fileSize = imageInfo?.FileSize?.value || 0
  // https://help.aliyun.com/zh/oss/user-guide/resize-images-4?spm=a2c4g.11186623.0.0.6a316bd7KUAGlt#section-vt5-1qn-vdb
  // OSS图片压缩、添加水印处理不能超过以下条件
  if (_imageWidth > 16384 || _imageHeight > 16384 || _fileSize > 20 * 1024 * 1024) {
    return _path
  }

  const targetWidth = Math.round(_imageWidth || 500)
  const targetHeight = Math.round(_imageHeight || 500)
  let targetImageSize = Math.max(targetWidth, targetHeight)
  if (targetWidth / targetHeight > 2) {
    targetImageSize = targetHeight
  } else if (targetHeight / targetWidth > 2) {
    targetImageSize = targetWidth
  }
  const imageSize = 450
  const textSize = 10
  // 二维码缩放比例
  const _imageSizeZoom = Math.round((targetImageSize / imageSize) * textSize)
  const textX = Math.round(_imageSizeZoom / 1.2)
  const textY = Math.round(_imageSizeZoom / 2)
  // 二维码水印右侧距离 g_se 参数g决定方向
  const imageX = Math.round(_imageSizeZoom)
  // 二维码水印底部距离 g_se 参数g决定方向
  const imageY = Math.round(textY * 2 + _imageSizeZoom)
  const _textSize = Math.round(imageY / 2)
  // 二维码图片原始长宽500 缩放比例 _imageSize 按比例得出需要裁剪的大小 circleR
  const circleR = Math.round(250 / (500 / (500 * (_imageSizeZoom / 100))))

  const watermarkImageBase64 = repalceCode(
    `${watermarkImage}?x-oss-process=image/resize,p_${_imageSizeZoom}/circle,r_${circleR}/format,png`
  )
  const watermarkTextBase64 = repalceCode(`${watermarkText}`)

  const watermarkOssImage = `watermark,image_${watermarkImageBase64},g_se,x_${imageX},y_${imageY}`

  // 通过三层叠加的方式去添加阴影
  // eslint-disable-next-line max-len
  const watermarkOssText1 = `watermark,text_${watermarkTextBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_000000,shadow_100,t_100,g_se,x_${Math.round(
    textX * 0.95
  )},y_${Math.round(textY * 0.95)}`
  // eslint-disable-next-line max-len
  const watermarkOssText2 = `watermark,text_${watermarkTextBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_000000,shadow_100,t_100,g_se,x_${Math.round(
    textX * 0.9
  )},y_${Math.round(textY * 0.9)}`
  // eslint-disable-next-line max-len
  const watermarkOssText3 = `watermark,text_${watermarkTextBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_FFFFFF,shadow_100,t_100,g_se,x_${textX},y_${textY}`
  // 添加auto-orient,1使进么自适应旋转
  // 文档https://help.aliyun.com/zh/oss/user-guide/auto-rotate-4?spm=a2c4g.11186623.0.i33
  const linkSymbol = (_path.includes('?') ? '' : '?') + (_path.includes('x-oss-process=') ? '/' : 'x-oss-process=image/auto-orient,1/')

  // 头像昵称水印
  const avatarName = await getUserWatermark(targetImageSize, imageX, imageY, targetWidth)
  return _path + linkSymbol + watermarkOssImage + '/' + watermarkOssText1 + '/' + watermarkOssText2 + '/' + watermarkOssText3 + avatarName
}
export function repalceCode(code) {
  return encode(code).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
export function getPathIsOss(path) {
  const ossFlag = ['mtdsrestest.oppein.com', 'mtdsres.oppein.com', 'mtdsosscdn.oppein.com', 'oss-cn-shenzhen', 'aliyuncs.com']
  // 判断是否OSS链接 是则用OSS处理水印
  const pathIsOss = ossFlag.reduce((prev, next) => {
    if (path.includes(next)) {
      prev = true
    }
    return prev
  }, false)
  return pathIsOss
}
// 头像昵称水印
export async function getUserWatermark(targetImageSize, imageX, imageY, targetWidth) {
  const bizcardInfo = await getBizcard()
  if (!bizcardInfo.avatar) {
    bizcardInfo.avatar = `MTDS/sale-tool-frontend/images/common/defaultHead.png`
  }
  if (!bizcardInfo.name) {
    bizcardInfo.name = store.getters.userInfo.name
  }
  let url = `${removeURLParameter(handlePath(bizcardInfo.avatar))}?x-oss-process=image/info`
  const pathIsOss = getPathIsOss(url)

  // 头像非阿里云图片取默认图片
  if (!pathIsOss) {
    bizcardInfo.avatar = `MTDS/sale-tool-frontend/images/common/defaultHead.png`
    url = `${removeURLParameter(handlePath(bizcardInfo.avatar))}?x-oss-process=image/info`
  }

  // 设置头像默认宽高200
  let avatarWH = 200
  const imageInfo = await uniRequestPromise({
    url
  })
  const _imageWidth = imageInfo?.ImageWidth?.value || 0
  const _imageHeight = imageInfo?.ImageHeight?.value || 0
  avatarWH = Math.min(_imageWidth, _imageHeight)
  // 图片缩放比例 设置p_{_imageSizeZoom}时以百分比为单位
  const _imageSizeZoom = Math.round((targetImageSize / avatarWH) * 4)
  // 头像真实宽度: avatarWidth * (_imageSizeZoom / 100)
  const avatarRealWH = avatarWH * (_imageSizeZoom / 100)
  // 头像默认设置200宽高 通过h_${avatarWH},w_${avatarWH}设置 缩放比例 _imageSize 按比例得出需要裁剪的大小 circleR
  const avatarCircleR = Math.round(avatarWH / 2 / (avatarWH / avatarRealWH))
  const _textSize = Math.round(imageY / 2)
  // 头像水印左侧距离 g_sw 参数g决定方向
  const avatarX = Math.round((avatarWH / 4) * (_imageSizeZoom / 100))
  // 头像水印底部距离 g_sw 参数g决定方向
  const avatarY = Math.round(imageY / 2)
  // 头像左边距 + 头像真实宽度 + 头像左边距一半
  const nameX = Math.round(avatarX + avatarRealWH + avatarX / 2)
  // 头像Y轴距离 + 文字大小一半
  const nameY = Math.round(avatarRealWH / 2 + _textSize / 2)

  const nicknameBase64 = repalceCode(bizcardInfo.name)
  // eslint-disable-next-line max-len
  const nicknameText1 = `watermark,text_${nicknameBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_000000,shadow_100,t_100,g_sw,x_${Math.round(
    nameX * 1.01
  )},y_${Math.round(nameY * 1.01)}`
  // eslint-disable-next-line max-len
  const nicknameText2 = `watermark,text_${nicknameBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_000000,shadow_100,t_100,g_sw,x_${Math.round(
    nameX * 1.02
  )},y_${Math.round(nameY * 1.02)}`
  // eslint-disable-next-line max-len
  const nicknameText3 = `watermark,text_${nicknameBase64},type_ZmFuZ3poZW5naGVpdGk,size_${_textSize},color_FFFFFF,shadow_100,t_100,g_sw,x_${nameX},y_${nameY}`

  let avatarImage = ''
  // eslint-disable-next-line max-len
  const avatarBase64 = repalceCode(
    // eslint-disable-next-line max-len
    `${bizcardInfo.avatar}?x-oss-process=image/crop,w_${avatarWH},h_${avatarWH},g_center/resize,p_${_imageSizeZoom}/auto-orient,1/circle,r_${avatarCircleR}/format,png`
  )
  avatarImage = `watermark,image_${avatarBase64},g_sw,x_${avatarX},y_${avatarY}`

  return '/' + nicknameText1 + '/' + nicknameText2 + '/' + nicknameText3 + '/' + avatarImage
}

export function getBizcard() {
  const { id: userInfoId } = store.getters.userInfo
  let bizcardKey = null
  if (userInfoId) {
    bizcardKey = `bizcard-${userInfoId}`
  }
  return new Promise(async (resolve) => {
    if (bizcardKey && storage.getItem(bizcardKey)) {
      return resolve(storage.getItem(bizcardKey))
    }
    try {
      const { data: bizcardInfo, status } = await request('callingCard/getBizcard')
      if (!status) {
        return resolve(null)
      }
      if (bizcardKey) {
        storage.setItem(bizcardKey, bizcardInfo)
      }
      return resolve(bizcardInfo)
    } catch (error) {
      return resolve(null)
    }
  })
}

/**
 * 获取每页案例里浏览量最高的2条
 * @param {Array} list 数组对象
 * @returns 结果集
 */
export function getHotCase(list) {
  // 数据小于10条时不获取
  if (list.length < 10) {
    return []
  }
  const hotList = list.reduce((result, item) => {
    if (result[0]) {
      if (result[0].viewNum < item.viewNum) {
        result[1] = result[0]
        result[0] = item
      } else if ((result[1] && result[1].viewNum < item.viewNum) || !result[1]) {
        result[1] = item
      }
    } else {
      result[0] = item
    }
    return result
  }, [])
  hotList.map((item) => (item.isHot = true))
  return hotList
}

// 判断是否图片
export const isImage = (ossKey) => {
  if (!ossKey) {
    return false
  }
  // 获取后缀
  if (ossKey.indexOf('?') > -1) {
    ossKey = ossKey.split('?')[0]
  }
  const suffix = ossKey.split('.').pop()
  if (!suffix) {
    return false
  }
  return IMAGE_SUFFIX.includes(suffix.toUpperCase())
}
// 判断是否视频
export const isVideo = (ossKey) => {
  if (!ossKey) {
    return false
  }
  // 获取后缀
  if (ossKey.indexOf('?') > -1) {
    ossKey = ossKey.split('?')[0]
  }
  const suffix = ossKey.split('.').pop()
  if (!suffix) {
    return false
  }
  return VIDEO_SUFFIX.includes(suffix.toUpperCase())
}

/**
 * 获取文件后缀格式
 * @param {string} filePath 文件路径或URL
 * @returns {string} 文件后缀（小写），如果没有后缀则返回空字符串
 */
export function getFileSuffix(filePath) {
  if (!filePath) {
    return ''
  }
  // 去除链接参数
  const pathWithoutParams = removeURLParameter(filePath)
  // 获取文件名部分（处理路径中的斜杠）
  const fileName = pathWithoutParams.split('/').pop()
  // 获取后缀
  const dotIndex = fileName.lastIndexOf('.')
  // 如果没有找到点或者点在最后一个位置，则没有后缀
  if (dotIndex === -1 || dotIndex === fileName.length - 1) {
    return ''
  }
  // 返回小写的后缀
  return fileName.substring(dotIndex + 1).toLowerCase()
}

/**
 * @param {String} text 需要高亮的文本
 * @param {Array} keywords 设置高亮的关键字
 * @param {Object} options 设置关键字高亮的相关参数
 * options: {
 *  activeStyle: {
      fontSize: '26rpx',
      color: '#333'
    }, // 默认样式
 *  inactiveStyle: {
      fontSize: '28rpx',
      color: '#4367ff'
    }, // 激活样式
 * }
 * @desc 获取高亮文本
 */
export const getTextHilightToKeywords = (
  text,
  keywords,
  options = {
    activeStyle: {
      fontSize: '26rpx',
      color: '#333'
    },
    inactiveStyle: {
      fontSize: '28rpx',
      color: '#4367ff'
    }
  }
) => {
  if (!text || !isArray(keywords) || !keywords.length) {
    return `<span style="${objectToStyle(activeStyle)}">${text}</span>`
  }
  const activeStyle = isUndefined(options?.activeStyle)
    ? {
        fontSize: '26rpx',
        color: '#333'
      }
    : options.activeStyle
  const inactiveStyle = isUndefined(options?.inactiveStyle)
    ? {
        fontSize: '26rpx',
        color: '#333'
      }
    : options.inactiveStyle
  const keywordRegex = new RegExp(keywords.join('|'), 'gi')
  const _text = text.replace(keywordRegex, `<span style="${objectToStyle(inactiveStyle)}">$&</span>`)
  return `<span style="${objectToStyle(activeStyle)}">${_text}</span>`
}

/**
 * @param {String} encodedStr
 * @desc 获取不知道被转译过多少次的str
 */
export const decodeURIComponentString = (str = '') => {
  let prevStr = ''

  while (prevStr !== str) {
    prevStr = str
    str = decodeURIComponent(str)
  }

  return str
}

/**
 * 等待获取userInfo 最多等待5秒
 * @param {Number} ms 等待间隔时间 毫秒
 * @returns token
 */
export const waitForUserInfo = async function (ms = 100) {
  const getUserInfo = () => store.getters.userInfo
  let userInfo = getUserInfo()
  let timmer = 5000 // 最多等待5秒
  while (!userInfo && timmer > 0) {
    await asyncdDelay(ms)
    timmer -= ms
    userInfo = getUserInfo()
  }
  return userInfo
}

// 获取两个数组的不同元素
export const findDifferent = (arr1, arr2) => {
  // 先合并两个数组并去重
  const mergedAndFiltered = [...new Set([...arr1, ...arr2])]
  // 筛选出只在一个数组中存在的元素
  const different = mergedAndFiltered.filter((value) => {
    return arr1.indexOf(value) === -1 || arr2.indexOf(value) === -1
  })
  return different
}

/**
 * 获取分享带入的参数：覆盖小程序跳转、二维码分享、页面内跳转场景
 */
export const getPageQuery = async function () {
  const curPage = getCurPage()
  console.log('curPage', curPage)
  const options = curPage?.options || {}
  let _options = deepClone(options)
  const extraData = uni.getStorageSync('EXTRA_DATA')
  uni.removeStorageSync('EXTRA_DATA')
  const useQuery = Object.keys(options).length > 0
  if (options?.scene) {
    _options = await getQrCodeContent(options.scene)
    delete options.scene
  } else if (!useQuery && extraData) {
    _options = deepClone(extraData)
  }
  console.log('_options', { ..._options })
  return _options
}
// 自定义发现页跳转逻辑
export const jumpToFindPage = (item, options = { selectBrand: '', mtdsUserId: '', saleOrgId: '' }) => {
  const curAppid = env.appid
  const curCoverImg = removeURLParameter(handlePath(item?.ossKey || item?.url))
  const router = item?.jump?.router?.[curAppid] || {}
  const params = router?.query || {}
  params.brand = options?.selectBrand || ''
  params.mtdsUserId = options?.mtdsUserId || ''
  params.saleOrgId = options?.saleOrgId || ''
  params.from = 'findpage'
  const navigateType = router?.navigateType || 'navigateTo'
  if (!router?.path) {
    if (curCoverImg && !isVideo(curCoverImg)) {
      uni.previewImage({
        current: curCoverImg,
        urls: [curCoverImg]
      })
    }
    return
  }
  if (navigateType === 'switchTab') {
    uni.switchTab({
      url: router.path
    })
    return
  }
  jumpTo({ url: router.path, params, type: navigateType })
}

export const getMpAuditStatus = async () => {
  const mpAuditStatus = await uniRequestPromise({
    url: `${env.ossProUrl}/MARKET-MP/mp-audit.json?t=${new Date().getTime()}`
  })
  return mpAuditStatus
}

/**
 * 获取预览平台统一跳转链接
 * @param {*} options
 * - url 需要预览的附件url
 * @returns fileviewPath
 */
export const getFileviewPath = (options = { url: '', title: '' }) => {
  let _url = options?.url || ''
  if (!_url) {
    return ''
  }
  const _title = options?.title || '附件预览'
  const suffix = removeURLParameter(_url).split('.').pop().toLocaleLowerCase()
  _url = handlePath(_url).replaceAll('mtdsrestest.oppein.com', 'opyx-mtds-test.oss-cn-shenzhen-internal.aliyuncs.com')
  _url = handlePath(_url).replaceAll('mtdsosscdn.oppein.com', 'opyx-mtds-pro.oss-cn-shenzhen-internal.aliyuncs.com')
  return `https://fileview.oppein.com/onlinePreview?title=${_title}&url=${encodeURIComponent(encode(_url))}&${
    suffix === 'pdf' ? 'officePreviewType=pdf' : ''
  }`
}

/**
 * 处理mcs目录数据格式
 * @param {McsCatalogItem[]} data
 * @returns {McsCatalogItem[]} []
 */
export function handleMcsData(data = []) {
  if (!isArray(data)) {
    return []
  }

  return (data || []).reduce((prev, next) => {
    prev.push({
      ...next,
      expandInfoData: isJSON(next?.expandInfo) ? JSON.parse(next?.expandInfo || '{}') : {},
      children: handleMcsData(next?.children || [])
    })
    return prev
  }, [])
}

// 获取金额千分位
export const getAmountThousands = (num) => {
  num = +num
  const _num = isNumber(+num) ? num : 0
  return _num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 阿拉伯数字转中文大写
export const toChinesNum = (num) => {
  const changeNum = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'] // changeNum[0] = "零"
  const unit = ['', '十', '百', '千', '万']
  num = parseInt(num)
  const getWan = (temp) => {
    const strArr = temp.toString().split('').reverse()
    let newNum = ''
    for (let i = 0; i < strArr.length; i++) {
      newNum =
        (i === 0 && strArr[i] === 0
          ? ''
          : i > 0 && strArr[i] === 0 && strArr[i - 1] === 0
          ? ''
          : changeNum[strArr[i]] + (strArr[i] === 0 ? unit[0] : unit[i])) + newNum
    }
    return newNum
  }
  const overWan = Math.floor(num / 10000)
  let noWan = num % 10000
  if (noWan.toString().length < 4) {
    noWan = '0' + noWan
  }
  let capitalizationNum = overWan ? getWan(overWan) + '万' + getWan(noWan) : getWan(num)
  if (num > 9 && num < 20) {
    capitalizationNum = capitalizationNum.substr(1, 2)
  }
  return capitalizationNum
}

/**
 * 千位分隔,以逗号分隔
 * @param num 需格式化的值
 * @param point 小数位数
 * @returns 格式化后的符串
 */
export const thousandSeparation = (num, point = 0) => {
  if (!num) {
    return (0).toFixed(point)
  }
  const formatAmount = Number(num)
    .toFixed(point)
    .toString()
    .replace(/[^0-9.]+/g, '')
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return formatAmount
}

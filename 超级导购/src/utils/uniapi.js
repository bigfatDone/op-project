import { isString, isArray, objectToQuery, isObject, decodeURIComponentString, getOauth2AccessToken, btnCollector } from '@/utils/tools'
import { Toast, Confirm } from '@/utils/dialog'
import { request } from '@/services'
import { WX_APPID, AMAP_KEYS, NO_LOGIN_NEEDED_PAGES } from '@/utils/_var.js'

// 根据pages.json自动生成的
import AppPages from '@/libs/pages.js'

// 免登录白名单（执行登录，但不自动跳转登录的页面）
const loginWhiteList = [
  ...NO_LOGIN_NEEDED_PAGES, // 不需要登录的页面
  'pages/home/index',
  'pages-common/oppein-description/index',
  'pages-business/live-training/index',
  'pages-business/live-training/room/index',
  'pages-common/operation-guidance/index',
  'pages-business/follow/index',
  'pages-business/follow/auth',
  'pages-common/download-file/index'
]

// 切换到登录页
export function toLoginPage(isReplace = false, options = { isToFormUrl: true }) {
  // isReplace 是否强制登录
  const curPage = getCurPage()
  let url, route
  if (!curPage) {
    // 直接打开分包页面不能直接获取到当前页面，需要从launch参数中取得。
    const options = wx.getEnterOptionsSync()
    console.log('wx.getEnterOptionsSync()', options)
    route = options.path
    url = `/${route}?${objectToQuery(options.query)}`
  } else {
    route = curPage.route
    url = `/${route}?${objectToQuery(curPage.options)}`
  }
  // 首页交互 打开首页时,不管是否登录都不需要跳转到登录页
  if (route && loginWhiteList.some((x) => route === x) && !isReplace) {
    return
  }

  if (route === 'pages-my/login/index') {
    return
  }

  // 登录前携带onLoad参数，以及当前页面地址
  const params = {
    // options: objectToQuery(curPage?.options),
    // url: encodeURIComponent(fullPath),
    url: encodeURIComponent(url),
    isReplace
  }
  !options?.isToFormUrl && delete params.url
  console.log('jumpto login params', params)
  jumpTo({ name: 'login', params, type: 'reLaunch' })
}

// 微信授权
export function wxLogin() {
  return new Promise((resolve, reject) => {
    /* #ifndef H5 */
    uni.login({
      provider: 'weixin',
      timeout: 30000,
      success(res) {
        resolve(res.code)
      },
      fail(err) {
        console.log('err', err)
        if (/ENOTFOUND/.test(err.errMsg)) {
          Toast('网络连接失败，请检查网络设置')
        }

        // 需重新登录
        // login:fail 需要重新登录
        if (/login:fail/.test(err.errMsg)) {
          toLoginPage()
        }
        reject(err)
      }
    })
    /* #endif */
    /* #ifdef H5 */
    reject({ errMsg: '' })
    /* #endif */
  })
}

// 获取应用手机号 phoneCode： 动态令牌
// https://developers.weixin.qq.com/miniprogram/dev/framework/open-ability/getPhoneNumber.html
export function getUserPhoneNumberByCode(code) {
  return new Promise(async (resolve, reject) => {
    try {
      // 获取小程序用户手机号
      const { status, data, message } = await request('common/getUserPhoneNumberByCode', { appid: WX_APPID, code }, { hasToast: false })
      if (!status) {
        reject({ status: false, message: message || '手机号码获取失败', data: '' })
      } else {
        resolve({ status: true, message: '手机号码获取成功', data: data.phoneNumber || data.purePhoneNumber })
      }
    } catch (error) {
      console.error('getUserPhoneNumberByCode error', error)
      reject({ status: false, message: '手机号码获取失败', data: '' })
    }
  })
}

/**
 * 通过路由名称得到页面地址
 * @param {String} name 页面名称
 */
export function findPagePath(name) {
  for (const prop in AppPages) {
    if (prop === name) {
      return AppPages[prop].path
    }
  }

  return ''
}

/**
 * 路由跳转
 * name：建议传入名称
 * @param {String} name 路由地址或路由名称
 * @param {Object} params 跳转参数
 * 详情：https://uniapp.dcloud.io/api/router.html#navigateto
 */
export function jumpTo(options = {}) {
  let name = '',
    url = '',
    params = '',
    type = 'navigateTo',
    replace = false
  if (typeof options === 'string') {
    if (/\//.test(options)) {
      url = options
    } else {
      name = options
    }
  } else {
    name = options.name
    url = options.url
    params = options.params
    type = options.type || type
    replace = options.replace || replace
  }
  // 提醒
  url && type === 'h5Url' && /\//.test(url) && console.warn('建议跳转使用路由名称')
  if (name) {
    url = findPagePath(name)
    if (!url) {
      console.error('未提取到页面地址，请检查路由名称', name)
      return
    }
  }

  if (!url) {
    console.error('路由地址不正确 url:' + url + ', name:' + name)
    return
  }

  if (params) {
    const symbol = url.includes('?') ? '&' : '?'
    const paramsStr = isObject(params) ? objectToQuery(params) : params
    url += symbol + paramsStr
  }

  const consoleStyle = 'color: #fff; background: #07c160; padding:5px; border-radius: 4px;'
  console.info(`%cjumpTo ${type} 当前跳转页面地址: ${url}`, consoleStyle)

  switch (type) {
    case 'h5Url':
      if (replace) {
        window.location.replace(url)
      } else {
        window.location.href = url
      }
      break
    case 'navigateTo':
      uni.navigateTo({ url })
      break
    case 'redirectTo':
      uni.redirectTo({ url })
      break
    case 'reLaunch':
      uni.reLaunch({ url })
      break
    case 'navigateBack':
      uni.navigateBack({ url })
      break
    default:
      'navigateTo'
  }
}

/**
 * 切换首页tab
 * @param {String} name 跳转路由名称
 * @param {Object} params 跳转参数
 */
export function switchTab(name, params = {}, type = 'reLaunch') {
  let url = /\//.test(name) ? name : findPagePath(name)
  if (params && JSON.stringify(params) !== '{}') {
    url += '?' + (isString(params) ? params : objectToQuery(params))
  }

  uni.switchTab({
    url,
    fail: (e) => {
      // console.log('uni.switchTab fail', e)
      jumpTo({ name, params, type })
    }
  })
}

/**
 * 切换首页tab
 * @param {String} name 跳转路由名称
 * @param {Object} params 跳转参数
 */
export function switchTabUrl(url, params = {}) {
  if (params && JSON.stringify(params) !== '{}') {
    url += '?' + (isString(params) ? params : objectToQuery(params))
  }

  uni.switchTab({
    url,
    fail: (e) => {
      // console.log('uni.switchTab fail', e)
      jumpTo({ url, params, type: 'reLaunch' })
    }
  })
}

/**
 * 页面返回
 * @param {Number} delta 回退步数
 */
export function navigateBack(delta = 1, onComplete = function () {}) {
  const success = function () {
    onComplete && onComplete()
  }
  uni.navigateBack({ delta, success })

  const isFirstPage = getCurrentPages().length === 1
  if (isFirstPage) {
    uni.reLaunch()
    uni.switchTab({
      url: '/pages/home/index'
    })
  }
}

/**
 * 重定向
 * @param {String} url 地址或名称
 * @param {Object} params 参数
 */
export function redirect(url, params = {}) {
  let name = ''
  if (!/\//.test(url)) {
    name = url
  }

  jumpTo({
    url,
    name,
    params,
    replace: true
  })
}

// 重定向
export function redirectTo(name, code = '') {
  console.log(name)
  uni.redirectTo({ url: name + code })
}

// 刷新当前页面
export function refresh() {
  const curPage = getCurPage()
  const search = objectToQuery(curPage?.options)
  const url = curPage?.route + (search ? '?' + search : '')
  if (!url) {
    console.error('当前页面不存在')
    return
  }
  console.info('%c刷新:' + url, 'color: #42b983;')

  redirect(url)
}
// 重新加载当前页面生命周期
export function reloadPage() {
  /* #ifdef H5 */
  window.location.reload()
  /* #endif */
  /* #ifdef MP-WEIXIN */
  const curPage = getCurPage()

  if (!curPage) {
    console.error('当前页面不存在')
    return
  }
  curPage.onLoad(curPage?.options || {})
  curPage.onShow(curPage?.options || {})
  curPage.onReady(curPage?.options || {})
  /* #endif */
}

// 获取当前页面url
export function getCurPage() {
  const pages = getCurrentPages()
  return pages[pages.length - 1]
}

/*获取当前页参数*/
export function getCurrentPageParam() {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] || {}
  const options = currentPage?.options || {}
  return options
}

/**
 * 获取当前页面的信息
 */
export function getCurrentPageInfo() {
  const curPage = getCurPage()
  let currentPath = ''
  if (!curPage) {
    const options = wx.getEnterOptionsSync()
    currentPath = `/${options.path}`
  } else {
    currentPath = `/${curPage.route}`
  }
  const appPagesPathList = Object.keys(AppPages).reduce((prev, next) => {
    const data = AppPages[next]
    if (!prev[data.path]) {
      prev[data.path] = { ...data }
    }
    return prev
  }, {})
  const pageInfo = appPagesPathList[currentPath] || null

  return pageInfo || {}
}

// 复制粘贴
export function copyText(text, tips = '', ifShowTips = true, content) {
  if (!text) {
    return
  }
  uni.setClipboardData({
    data: text,
    success() {
      if (ifShowTips) {
        Toast(`${tips}复制成功`)
      } else {
        Toast(`${content}`)
      }
    },
    fail() {
      Toast(`${tips}复制失败`)
    }
  })
}

// 选择文件
// sourceType ['album', 'camera', 'video']
// 注意注意：
// sourceType： 只能为数组， 否则无响应；
// 而且值是二选一，填两个的话会弹起两次
/**
 * 选择文件核心逻辑
 * @param  {String}    sourceType 可选值：['album', 'camera', 'video']
 * @param  {Number}    count      选择数量
 */
export function _chooseFile(sourceType = 'album', count = 1) {
  return new Promise((resolve, reject) => {
    if (sourceType === 'album' || sourceType === 'camera') {
      uni.chooseImage({
        count,
        // sizeType: ['original', 'compressed'],
        sourceType: isArray(sourceType) ? sourceType : [sourceType],
        success(res) {
          console.info('_chooseFile.success', res)
          resolve(res.tempFilePaths)
        },
        fail(err) {
          console.info('_chooseFile.fail', err)
          // reject(err)
        }
      })
    } else {
      // sourceType: album 从相册选视频，camera 使用相机拍摄，默认为：['album', 'camera']
      uni.chooseVideo({
        sourceType: 'album', // 这里先写死从相册中选择
        success(res) {
          resolve([res.tempFilePath])
        },
        fail(err) {
          console.info('_chooseFile.fail', err)
          // reject(err)
        }
      })
    }
  })
}

/**
 * 对外获取方法
 * @param  {String}    sourceType 可选值：['album', 'camera', 'video']
 * @param  {Number}    count      选择数量
 * @param  {String}    authorContent 授权文字
 */
export async function chooseFile(sourceType = 'album', count = 1, authorContent = '授权相册与摄像头') {
  const _author = await checkAuthor('scope.camera', authorContent)

  if (_author === 1) {
    const paths = await _chooseFile(sourceType, count)
    return paths
  }

  return Promise.resolve([])
}

/**
 * 拨打电话
 * @param  {String, Array}    phoneList
 */
export function makePhoneCall(phoneList) {
  if (isString(phoneList)) {
    phoneList = phoneList.replace(/^[^\d]+/, '')
    uni.makePhoneCall({
      phoneNumber: phoneList
    })
  } else if (isArray(phoneList)) {
    actionSheet(phoneList).then(({ value: tel }) => {
      tel = tel.replace(/^[^\d]+/, '')
      // 拨打电话
      uni.makePhoneCall({
        phoneNumber: tel
      })
    })
  }
}

export function scrollTo(scrollTop, duration, selector) {
  return new Promise((resolve) => {
    const params = {
      scrollTop: scrollTop || 0,
      duration: duration || 999,
      selector: selector || '',
      complete: (res) => {
        resolve(res)
      }
    }
    uni.pageScrollTo(params)
  })
}

/**
 * 底部选择列表
 * @param {选项列表} list
 */
export function actionSheet(list, config = {}) {
  return new Promise(function (resolve, reject) {
    // list最多只支持6项
    const collections = list.slice(0, 6)
    Object.assign(config, {
      itemList: collections,
      success: (res) => {
        const value = collections[res.tapIndex]
        resolve({ ...res, value })
      },
      fail(res) {
        console.log('弹起失败', res, list, collections)
      }
    })

    uni.showActionSheet(config)
  })
}

/**
 * 获取网络状态
 */
export function getNetworkType() {
  return new Promise((resolve, reject) => {
    uni.getNetworkType({
      success(res) {
        resolve(res)
      },
      fail(res) {
        resolve({ networkType: 'none' })
      }
    })
  })
}

/**
 * 获取电池信息
 * @returns 电池信息
 */
export function getBatteryInfoSync() {
  return uni.getBatteryInfoSync()
}

/**
 * 获取系统信息
 * @returns 系统信息
 * https://developers.weixin.qq.com/miniprogram/dev/api/base/system/wx.getSystemInfoSync.html
 */
export function getSystemInfoSync() {
  return uni.getSystemInfoSync()
}

/**
 * 动态设置标题
 * @param {String} title 标题
 */
export function setPageTitle(title) {
  if (!title) {
    return
  }
  uni.setNavigationBarTitle({
    title: decodeURIComponentString(title)
  })
}

/**
 * 动态头部颜色
 * @param {String} backgroundColor 头部背景颜色
 * @param {String} fontColor 头部字体颜色 只支持 #ffffff #000000
 */
export function setPageColor(backgroundColor, fontColor = '#ffffff') {
  return new Promise((resolve, reject) => {
    uni.setNavigationBarColor({
      frontColor: fontColor,
      backgroundColor: backgroundColor,
      success: (success) => {
        resolve(success)
      },
      fail: (error) => {
        reject(new Error(error))
      }
    })
  })
}

/**
 * 发出通知
 * @param {String} name 发出函数名称
 * @param {Object} data 对象
 */
export function xEmit(name, data = {}) {
  uni.$emit(name, data)
}

/**
 * 接收通知
 * @param {String} name 接收函数名称
 */
export function xReceive(name) {
  return new Promise((resolve, reject) => {
    uni.$on(name, (data) => {
      resolve(data)
    })
  })
}

export function nextTick(callback) {
  wx.nextTick(callback) // eslint-disable-line
}

/**
 * 获取用户授权或拒绝授权的列表
 */
export function getSetting(withSubscriptions = false) {
  return new Promise((resolve, reject) => {
    const config = {
      withSubscriptions,
      success(setting) {
        resolve(withSubscriptions ? setting.subscriptionsSetting : setting.authSetting)
      },
      fail() {
        resolve({})
      }
    }

    uni.getSetting(config)
  })
}

/**
 * 检查用户操作权限
 * @param {作用域} scope
 *  scope           对应接口            描述
    scope.userInfo  wx.getUserInfo     用户信息
    scope.userLocation  wx.getLocation, wx.chooseLocation    地理位置
    scope.userLocationBackground    wx.startLocationUpdateBackground     后台定位
    scope.address   wx.chooseAddress     通讯地址
    scope.invoiceTitle  wx.chooseInvoiceTitle    发票抬头
    scope.invoice   wx.chooseInvoice     获取发票
    scope.werun wx.getWeRunData  微信运动步数
    scope.record    wx.startRecord   录音功能
    scope.writePhotosAlbum  wx.saveImageToPhotosAlbum, wx.saveVideoToPhotosAlbum     保存到相册
    scope.camera    camera 组件  摄像头
 */
// scope: 域
// authorContent: 授权说明
export function checkAuthor(scope, authorContent, showToast = true) {
  return new Promise(function (resolve, reject) {
    uni.authorize({
      scope,
      success: (res) => {
        resolve(1)
      },
      fail: (error) => {
        if (showToast) {
          if (error && error.errMsg) {
            if (error.errMsg.includes('auth deny')) {
              Toast('预授权失败: 您禁止了使用当前功能')
            } else {
              Toast('预授权失败:' + error.errMsg)
            }
          } else {
            Toast('预授权失败:' + JSON.stringify(error))
          }
        }
        // 再次提示授权
        Confirm({
          content: authorContent || '需要您授权获取',
          confirm() {
            uni.openSetting({
              success(res) {
                if (res.authSetting[scope] === true) {
                  resolve(1)
                } else {
                  resolve(-1)
                }
              },
              fail() {
                resolve(0)
              }
            })
          },
          cancel() {
            resolve(-1)
          }
        })
      }
    })
  })
}

/**
 * 检查用户操作权限
 * @param {作用域} scope
 */
export function authorize(scope) {
  return new Promise(function (resolve) {
    uni.authorize({
      scope,
      success: () => {
        resolve(true)
      },
      fail: () => {
        resolve(false)
      }
    })
  })
}

// 获取当前位置
// {
//     accuracy: 65 精度
//     errMsg: "getLocation:ok"
//     horizontalAccuracy: 65 水平精度
//     latitude: 22.54286  经度
//     longitude: 114.05956  纬度
//     speed: -1 速度
//     verticalAccuracy: 65 垂直精度
// }
function _getLocation() {
  return new Promise((resolve, reject) => {
    uni.getLocation({
      type: 'gcj02',
      success(res) {
        res.locationDate = new Date().getTime()
        resolve(res)
      },
      fail() {
        Toast('请检查是否开启GPS定位权限')
        resolve({ longitude: '', latitude: '' })
      }
    })
  })
}

/**
 * 打开地图
 * @param {地图配置对象} config
 * config.latitude 纬度
 * config.longitude 经度
 * config.scale 缩放比例
 * config.name 位置名
 * config.address 地址的详细说明
 */
export function openLocation(config) {
  return new Promise((resolve, reject) => {
    if (!Number(config.latitude) || !Number(config.longitude)) {
      reject(new Error('当前位置定位异常'))
    }
    uni.openLocation({
      ...config,
      success(res) {
        resolve(res)
      },
      fail(error) {
        console.error(error)
        Toast('请检查是否开启GPS定位权限')
        reject(error)
      }
    })
  })
}

/**
 * 打开地图选择位置
 * @param {地图配置对象} config
 * config.latitude 纬度
 * config.longitude 经度
 * config.keyword 搜索关键字，仅App平台支持
 */
export function chooseLocation(config) {
  return new Promise((resolve, reject) => {
    uni.chooseLocation({
      ...config,
      success(res) {
        resolve(res)
      },
      fail(error) {
        console.error(error)
        if (error && error.errMsg === 'chooseLocation:fail cancel') {
          // Toast('用户取消')
        } else {
          Toast('请检查是否开启GPS定位权限')
        }
        reject(error)
      }
    })
  })
}

/**
 * 对外获取方法
 */
export async function getLocation(authorContent = '获取当前位置，需要您授权') {
  const _location = await checkAuthor('scope.userLocation', authorContent)

  if (_location === 1) {
    const location = await _getLocation()
    return location
  }

  return Promise.resolve({ longitude: '', latitude: '' })
}

export function uniRequestPromise(options) {
  return new Promise(function (resolve, reject) {
    uni.request({
      url: options?.url,
      method: options?.method || 'GET',
      data: options?.params || {},
      dataType: options?.dataType || 'json',
      responseType: options?.responseType || 'text',
      withCredentials: options?.withCredentials || false,
      header: {
        'Oauth2-AccessToken': getOauth2AccessToken()
      },
      success(rs) {
        if (rs?.statusCode !== 200) {
          resolve(null)
          return
        }
        resolve(rs.data)
      },
      fail(err) {
        options?.hasToast && Toast(JSON.stringify(err))
        reject(err)
      },
      complete(res) {
        if (res?.statusCode === 400) {
          let errMsg = []
          if (isString(res.data.errors)) {
            errMsg.push(res.data.errors)
          } else if (isObject(res.data.errors)) {
            Object.keys(res.data.errors).forEach((key) => {
              errMsg.push(key + ':' + isArray(res.data.errors[key]) ? res.data.errors[key][0] : res.data.errors[key])
            })
          } else if (isArray(res.data.errors)) {
            errMsg = errMsg.concat(res.data.errors)
          }
          Toast(errMsg.join(';'))
        } else if (res?.statusCode === 500) {
          Toast('serve error')
        }
      }
    })
  })
}

/**
 * 根据坐标转换成详细地址
 */
export function coordinateToAddress(config) {
  // https://lbs.amap.com/api/webservice/guide/api/georegeo/
  return new Promise(async (resolve, reject) => {
    if (!Number(config.latitude) || !Number(config.longitude)) {
      reject(new Error('当前位置定位异常'))
    }
    const amapKey = AMAP_KEYS[Math.round(Math.random() * (AMAP_KEYS.length - 1))]
    const params = {
      output: 'json',
      key: amapKey,
      location: `${config.longitude}, ${config.latitude}`
    }
    try {
      const { infocode, regeocode } = await uniRequestPromise({
        url: 'https://restapi.amap.com/v3/geocode/regeo',
        params
      })
      // request('common/coordinateToAddress', params, { hasToast: false })
      if (infocode === '10000') {
        resolve({ status: true, message: '地址转换成功', regeocode })
      } else {
        reject({ status: false, message: '地址转换失败' })
      }
    } catch (error) {
      reject({ status: false, error })
      console.error('coordinateToAddress error', error)
    }
  })
}

/**
 * 获取系统消息
 */
export async function getSystemInfo() {
  return new Promise((resolve, reject) => {
    uni.getSystemInfo({
      success(res) {
        resolve(res)
      },
      fail(error) {
        console.error('getSystemInfo', error)
        reject(error)
      }
    })
  })
}

// 页面返回控制
export function enableAlertBeforeUnload(options = {}) {
  uni.enableAlertBeforeUnload(options)
}
export function disableAlertBeforeUnload(options = {}) {
  uni.disableAlertBeforeUnload(options)
}

// 将内容复制到粘贴板
export function handleCopy(value) {
  Confirm({
    content: value, //模板中提示的内容
    confirmText: '复制内容',
    confirm: () => {
      //点击复制内容的后调函数
      //uni.setClipboardData方法就是将内容复制到粘贴板
      uni.setClipboardData({
        data: value, //要被复制的内容
        success: () => {
          //复制成功的回调函数
          Toast('复制成功')
        }
      })
    }
  })
}

/**
 * 获取图片信息
 * @param url 远程图片url，需要再白名单内
 * @param desc 描述
 * @return 图片本地信息
 */
export function getImageInfo(url, desc) {
  return new Promise((resolve, reject) => {
    if (!url) {
      return reject('')
    }
    uni.getImageInfo({
      src: url,
      success: function (rs) {
        resolve(rs)
      },
      fail: function (err) {
        console.error('getImageInfo err', err)
        desc && Toast(`获取${desc}图片信息失败：${url}`)
        reject(err)
      }
    })
  })
}

/**
 * 小程序查询元素
 * @param {*} select
 * @returns
 */
export function getBoundingClientRect(select) {
  return new Promise((resolve) => {
    uni
      .createSelectorQuery()
      .select(select)
      .boundingClientRect(function (rect) {
        resolve(rect)
      })
      .exec()
  })
}

// 消息订阅
export function requestSubscribeMessage(tmplIds = []) {
  return new Promise((resolve) => {
    if (!tmplIds || !tmplIds.length) {
      return resolve({ status: false, res: { msg: 'tmplIds为空' } })
    }
    const _tmplIds = isArray(tmplIds) ? tmplIds : [tmplIds]
    uni.requestSubscribeMessage({
      tmplIds: _tmplIds,
      success(res) {
        btnCollector('subscribe-message', { tmplIds: _tmplIds, status: true, res })
        resolve({ status: true, res })
      },
      fail(error) {
        btnCollector('subscribe-message', { tmplIds: _tmplIds, status: false, error })
        resolve({ status: false, res: error })
      }
    })
  })
}

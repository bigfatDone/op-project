import { request } from '@/services/index'
import { Alert, Modal, Toast } from '@/utils/dialog'
import store from '@/store/index'
import env from '@/utils/env'
import { getCurPage, jumpTo, wxLogin } from '@/utils/uniapi'
import storage from '@/utils/storage'
import { asyncdDelay, handlePath } from '@/utils/tools'
import { H5_APPID, WX_APPID } from '@/utils/_var'

const getWxSession = async function () {
  const wxSession = storage.getItem('WX_SESSION')
  if (wxSession) {
    return wxSession
  }
  try {
    const wxCode = await wxLogin()
    await asyncdDelay(100)
    const { status, data } = await request('common/getWxSession', { appid: env.appid, code: wxCode })
    if (!status) {
      return {}
    }
    return data
  } catch (error) {
    console.error('getWxSession error', error)
  }
}

const showActivityError = function (message) {
  const curPage = getCurPage()
  let currentPath
  if (!curPage) {
    const options = wx.getEnterOptionsSync()
    currentPath = options.path
  } else {
    currentPath = curPage.route
  }
  // console.log('currentPath', currentPath)
  if (currentPath === 'pages-activity/admin/index/index') {
    store.commit('setActivityErrorDialogMessage', message)
  } else if (currentPath === 'pages-activity/home/index') {
    Alert(message || '出错了，请稍候再试..')
  } else {
    Modal({
      title: '温馨提示',
      content: message,
      showCancel: false,
      confirmText: '历史活动',
      confirm() {
        toBrandIndex('redirectTo')
        // jumpTo({
        //   name: 'activity-list',
        //   type: 'redirectTo'
        // })
      }
    })
  }
}

export const getUserByUid = async (uid) => {
  const { status, data, message } = await request(
    'activity/getUserInfoByUid',
    {
      userId: uid
    },
    {
      headers: {
        appid: env.appid
      },
      hasToast: false
    }
  )
  if (!status) {
    showActivityError(message)
    return false
  }
  store.commit('setActivityUser', data)
  return true
}

// 获取优惠宝用户信息
export const getUserInfo = async function () {
  // console.log('getUserInfo store ↓↓↓↓', store)
  const BIOption = await getWxSession()
  const { data: bizcardInfo } = await request('callingCard/getBizcard')
  // console.log('bizcardInfo', bizcardInfo)
  const { status, data, message } = await request(
    'activity/getPromotionUserInfo',
    {
      name: store.getters.userInfo.name,
      mobile: store.getters.userInfo.mobile,
      openid: BIOption.openid,
      unionid: BIOption.unionid,
      nickName: bizcardInfo?.name || store.getters.userInfo.name,
      avatarUrl: bizcardInfo?.avatar || handlePath(store.getters.userInfo.picture)
    },
    {
      headers: {
        appid: env.appid
      },
      hasToast: false
    }
  )
  if (!status) {
    showActivityError(message)
    return false
  }
  store.commit('setActivityUser', data)
  return true
}

// 优惠宝活动用户注册
export const businessUserSignup = async function (activityId) {
  // console.log('businessUserSignup store ↓↓↓↓', store)
  // b端账号不需要定位信息
  // const location = await store.dispatch('initLocation')
  // const addr = {
  //   city: location.cityName || location.district,
  //   addr: location.city || location.district,
  //   lng: location.longitude,
  //   lat: location.latitude,
  //   adcode: location.adcode,
  //   province: location.province
  // }
  const { status, message } = await request(
    'activity/businessUserSignup',
    {
      // ...addr,
      ucUserId: store.getters.userInfo.id,
      activityId,
      appType: 1,
      userId: store.getters.activityUser.user.id,
      appUserId: store.getters.activityUser.appUser.id
    },
    {
      headers: {
        appid: env.appid
      },
      hasToast: false
    }
  )
  // console.log('businessUserSignup', status, message)
  if (!status) {
    showActivityError(message)
    return false
  }
  return true
}

// 获取活动用户信息
export const getActivityAndUserInfo = async function (activityId) {
  // console.log('getActivityAndUserInfo store ↓↓↓↓', store)
  const { status, data, message } = await request(
    'activity/getActivityAccountInfo',
    {
      signCustomer: false, // 导购工具是B端 不需要注册C端用户
      userId: store.getters.activityUser.user.id,
      activityId
    },
    {
      hasToast: false
    }
  )
  if (!status) {
    showActivityError(message)
    store.commit('setActivityInfo', null)
    return false
  }
  store.commit('setActivityInfo', data.activityInfo)
  store.commit('setLiveShowConfig', data.liveShowConfig)
  delete data.activityInfo
  delete data.liveShowConfig
  store.commit('setActivityUser', data)
  if (data.businessUser) {
    // 储存B端用户上次活动账号信息 ?
    storage.setItem('recentBasicInfo', { businessOrgId: data.businessOrgId })
  }
  return true
}

// 获取活动可报名品牌品类列表
export const getActivitySignUpBrandCategoryList = async function (activityId) {
  if (store.getters.activityInfo?.activityBrandCategoryList && (!activityId || activityId === store.getters.activityInfo.id)) {
    return store.getters.activityInfo.activityBrandCategoryList
  }
  const params = { activityId: activityId || store.getters.activityInfo.id }
  const { status, data, message } = await request('activity/getActivitySignUpBrandCategoryList', params)
  if (!status) {
    Toast(message || '获取活动可报名品牌品类列表异常！')
    return []
  }
  store.commit('setActivityInfo', {
    ...store.getters.activityInfo,
    activityBrandCategoryList: data
  })
  return data
}

// 如果品牌品类列表有且只有欧铂丽跟外品牌，则跳转欧铂丽小程序iHome
export const isOboli = async function (activityId) {
  const list = await getActivitySignUpBrandCategoryList(activityId)
  // console.log(list)
  // 全部只有外品牌的活动，不跳转欧铂丽小程序
  if (list.length > 0 && list.length === list.filter((x) => x.brandType === 1).length) {
    return false
  }
  return list.length > 0 && list.length === list.filter((x) => x.brandCode === 'brand_oboli' || x.brandType === 1).length
}

// 如果品牌品类列表有且只有欧铂尼跟外品牌，则跳转欧铂尼
export const isOboni = async function (activityId) {
  return false
  const list = await getActivitySignUpBrandCategoryList(activityId)
  // 全部只有外品牌的活动，不跳转欧铂尼小程序
  if (list.length > 0 && list.length === list.filter((x) => x.brandType === 1).length) {
    return false
  }
  return list.length > 0 && list.length === list.filter((x) => x.brandCode === 'brand_oboni' || x.brandType === 1).length
}

// 生成活动的渠道来源编码
export const sourceChannelGenerate = async function (activityId) {
  // 会员中心
  let firstLevel = '140'
  // 欧铂丽
  if (await isOboli(activityId)) {
    firstLevel = '119'
  }
  // 欧铂尼
  if (await isOboni(activityId)) {
    firstLevel = '143'
  }
  return [
    firstLevel,
    '330',
    [0, 2].includes(store.getters.activityInfo.type) ? '528' : '544' // 判断是是否集团活动或本地活动。
  ].join('')
}

export const checkSubscribe = async function () {
  // 获取用户关注公众号状态
  const { status, data, message } = await request(
    'activity/isSubscribe',
    {
      userId: store.getters.activityUser.user.id,
      appid: H5_APPID[env.nodeEnvType]
    },
    {
      loading: 'loading'
    }
  )

  if (!status) {
    Alert(message || '获取数据失败')
    return false
  }

  if (data === 'Subscribe') {
    return true
  }
  // 已授权未关注，跳转关注页
  if (data === 'AuthLogin') {
    jumpTo({ name: 'follow-index', params: { userId: store.getters.activityUser.user.id }, type: 'redirectTo' })
    return false
  }

  // 由于不支持hash nginx配置代理
  // https://oopuat.oppein.com/superSales/pages-business/follow/auth
  // https://aiuat.oppein.com/superSales/#/pages-business/follow/auth
  const domain = `${process.env.VUE_APP_OOPURL}/superSales/`
  // 未授权，跳转授权页
  jumpTo({
    name: 'h5',
    params: {
      page: encodeURIComponent(`${domain}/pages-business/follow/auth?userId=${store.getters.activityUser.user.id}`)
    },
    type: 'redirectTo'
  })
  return false
}

// 跳转B端首页（员工工作台）id: 活动id
export const toBrandIndex = async function (navigateType = 'navigateTo') {
  jumpTo({ name: 'activity-list', type: navigateType })
}

// 获取b端工具权限
export const getToolPermission = function (activity = null, user = null, type = '') {
  if (!activity || !user) {
    return false
  }
  const activityType = activity.type
  let result = true
  if (type === 'exportData') {
    // 本地活动、本地联盟
    if ([4, 5].includes(activityType) && !['SUPER_MANAGER', 'ORG_MANAGER'].includes(user.dataAuthorityRole)) {
      result = false
    }
    // 全国活动、区域活动
    if ([0, 2].includes(activityType) && !['SUPER_MANAGER', 'ORG_MANAGER', 'DATA_MANAGER'].includes(user.dataAuthorityRole)) {
      result = false
    }
  }

  if (type === 'fakeData' && !['SUPER_MANAGER', 'ORG_MANAGER'].includes(user.dataAuthorityRole)) {
    result = false
  }

  if (type === 'liveRedPacket') {
    // 直播小助理，有权限
    if (user.otherAuthorityRole === 'LIVE_MANAGER') {
      return true
    }
    if ([4, 5].includes(activityType)) {
      if (!['SUPER_MANAGER', 'ORG_MANAGER'].includes(user.dataAuthorityRole)) {
        result = false
      }
    }
    if ([0, 2].includes(activityType) && !['SUPER_MANAGER'].includes(user.dataAuthorityRole)) {
      result = false
    }
  }

  if (type === 'kpi') {
    if (!['SUPER_MANAGER'].includes(user.dataAuthorityRole)) {
      result = false
    }
  }

  if (type === 'goodsManage') {
    const playWay = user.activityPlayWays.find((item) => {
      return ['SELL_CARD', 'SECKILL_PRODUCT', 'HELP_SECKILL', 'GROUSE_PURCHASE', 'COUPON', 'LIVE'].includes(item)
    })
    result = !!playWay
    if (result) {
      // 直播小助理，有权限
      if (user.otherAuthorityRole === 'LIVE_MANAGER') {
        return true
      }
      if ([4, 5].includes(activityType)) {
        if (!['SUPER_MANAGER', 'ORG_MANAGER'].includes(user.dataAuthorityRole)) {
          result = false
        }
      }
      if ([0, 2].includes(activityType) && !['SUPER_MANAGER'].includes(user.dataAuthorityRole)) {
        result = false
      }
    }
  }
  return result
}

export const targetTypeList = [
  { value: 'ACT_BROWSE', label: '浏览' },
  { value: 'ACT_SIGNUP', label: '报名' },
  { value: 'ACT_BUY_ACTIVITY_CARD', label: '售卡' },
  { value: 'EMPLOYEE_SIGNUP_AMOUNT', label: '注册员工数' },
  { value: 'ACT_HELP_SECKILL', label: '秒杀' },
  { value: 'ACT_SECKILL', label: '限时抢购' },
  { value: 'ACT_GROUP_PURCHASE', label: '拼团' },
  { value: 'ACT_GROUP_PURCHASE_FINISH', label: '成团' },
  { value: 'ACT_ACTIVITY_COUPON', label: '优惠券' },
  { value: 'ACT_RESERVE_LIVE', label: '预约直播' },
  { value: 'ACT_INTO_LIVE', label: '进直播间' },
  { value: 'ACT_LIVE_PAYMENT', label: '直播下定' },
  { value: 'ACT_LIVE_SECKILL', label: '直播秒杀' }
]

export const marketList = ['A1', 'A2', 'A3', 'A4', 'B1', 'B2', 'B3', 'B4', 'C1', 'C2', 'C3', 'C4']

// 获取小程序二维码
export const getQrCodeCreate = function (page = '', query = {}, options = {}) {
  const envVersion = env.envVersion.toLocaleUpperCase()
  const originalScene = JSON.stringify(query)
  const data = {
    encrypt: true,
    appid: WX_APPID,
    page,
    originalScene,
    envVersion,
    width: 500,
    autoColor: true,
    isHyaline: true, // 透明底
    // lineColorR: '67',
    // lineColorG: '120',
    // lineColorB: '255',
    ...options
  }
  return request('common/qrCodeCreate', data).then((res) => {
    return res.data || { qrcodeUrl: '' }
  })
}

/**
 * 数组分割
 * @param arr 把数组分割为每几个一组
 * */
export const splitArr = (arr, num) => {
  //arr是你要分割的数组，num是以几个为一组
  const newArr = [] //首先创建一个新的空数组。用来存放分割好的数组
  for (let i = 0; i < arr.length; ) {
    //注意：这里与for循环不太一样的是，没有i++
    newArr.push(arr.slice(i, (i += num)))
  }
  return newArr
}

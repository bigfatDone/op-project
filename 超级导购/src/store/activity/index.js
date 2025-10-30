const state = {
  basicUser: null, // 基础用户信息
  user: null, // 裂变用户信息
  activity: null, // 活动信息
  liveShowConfig: null, // 直播配置信息
  activityDetailInfo: {}, // 活动详情
  activityErrorDialogMessage: null, // 账号错误信息
  // shareInfo: null, // 分享者信息
  // shareData: null, // 分享转发设置数据
  // appQuery: null, // 进入小程序所带参数，包含进入场景
  // pageQuery: null, // 页面参数
  // wxLoginInfo: null, //  用户微信信息
  // miniOpenId: '', // 小程序openId
  // mapConfig: null, // 地图配置信息
  // debugLog: [], // 调试信息
  // defaultActivity: {}, // 默认活动
  // isLiving: false, // 是否正在直播中，保利威直播状态
  // watchStatus: '', // 观看页状态，live(直播中)、playback(回放中)、end(已结束)、waiting(未开始)
  basicDataReady: false, // 初始化数据是否完成
  customerListFirstLoad: true, // B端客户列表是否第一次进入
  activityCustomerInfo: null, // 客户列表的客户信息
  activityOrderDetail: null, // B端订单详情
  isNewYear: false // 是否为新年红ui
}

const getters = {
  activityUser(state) {
    return state.user
  },
  activityInfo(state) {
    return state.activity
  },
  liveShowConfig(state) {
    return state.liveShowConfig
  },
  activityDetailInfo(state) {
    return state.activityDetailInfo
  },
  customerListFirstLoad(state) {
    return state.customerListFirstLoad
  },
  activityCustomerInfo(state) {
    return state.activityCustomerInfo
  },
  activityOrderDetail(state) {
    return state.activityOrderDetail
  },
  activityErrorDialogMessage(state) {
    return state.activityErrorDialogMessage
  },
  isNewYear(state) {
    return state.isNewYear
  }
}

const mutations = {
  setActivityUser(store, data) {
    if (data && store.user) {
      store.user = Object.assign({}, store.user, data)
    } else {
      store.user = data
    }
  },
  setActivityInfo(store, data) {
    store.activity = data
  },
  setLiveShowConfig(store, data) {
    store.liveShowConfig = data
  },
  setActivityDetail(store, data) {
    store.activityDetailInfo = data
  },
  setCustomerListFirstLoad(state, data) {
    state.customerListFirstLoad = data
  },
  setActivityCustomerInfo(state, data) {
    state.activityCustomerInfo = data
  },
  setActivityOrderDetail(state, data) {
    state.activityOrderDetail = data
  },
  setActivityErrorDialogMessage(state, data) {
    state.activityErrorDialogMessage = data
  },
  setIsNewYear(state, data) {
    state.isNewYear = data
  }
}

const actions = {}

export default {
  state,
  mutations,
  getters,
  actions
}

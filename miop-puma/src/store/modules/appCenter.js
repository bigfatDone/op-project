import appCenterApi from '@/api/appCenter'
const state = {
  platformList: [],
  configTypeList: [],
  subAppChannelList: [],
  appCodeList: [],
}

const actions = {
  async getPlatformList({ state, commit }) {
    if (state.platformList.length === 0) {
      const res = await appCenterApi.getSubAppPlatform()
      commit(
        'SET_PLATFORM_LIST',
        res.map((item) => ({ label: item.desc, value: item.value }))
      )
    }
    return state.platformList
  },
  async getConfigTypeList({ state, commit }) {
    if (state.configTypeList.length === 0) {
      const res = await appCenterApi.getConfigTypeList()
      commit(
        'SET_CONFIG_TYPE',
        res.map((item) => ({ label: item.desc, value: item.value }))
      )
    }
    return state.configTypeList
  },
  async getSubAppChannelList({ state, commit }) {
    if (state.configTypeList.length === 0) {
      const res = await appCenterApi.getSubAppChannelList()
      commit(
        'SET_SUB_APP_CHANNEL_LIST',
        res.map((item) => ({ label: item.desc, value: item.value }))
      )
    }
    return state.subAppChannelList
  },
  async getAppCodeList({ state, commit }) {
    if (state.appCodeList.length === 0) {
      const res = await appCenterApi.getAllAppList()
      commit(
        'SET_APP_CODE_LIST',
        res.map((item) => ({ label: `${item.appName}（${item.appCode}）`, value: item.appCode }))
      )
    }
    return state.subAppChannelList
  },
}

const mutations = {
  SET_PLATFORM_LIST(state, payload) {
    state.platformList = payload
  },
  SET_CONFIG_TYPE(state, payload) {
    state.configTypeList = payload
  },
  SET_SUB_APP_CHANNEL_LIST(state, payload) {
    state.subAppChannelList = payload
  },
  SET_APP_CODE_LIST(state, payload) {
    state.subAppChannelList = payload
  },
}

export default {
  namespaced: true,
  state,
  actions,
  mutations,
}

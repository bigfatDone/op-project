import Vue from 'vue'
import formCenterApi from '@/api/formContent'

const state = {
  form: {},
  // 自定义对话框数据
  customDialogData: {},
  // 关联查询数据
  customQueryData: {},
}
const getters = {
  hasCustomQueryDataWithAlias: state => alias => {
    return state.customQueryData.hasOwnProperty(alias)
  },
  hasCustomDialogDataWithAlias: state => alias => {
    return state.customDialogData.hasOwnProperty(alias)
  },
}

const actions = {
  getCustomQuery({ commit, state, getters }, alias) {
    if (getters.hasCustomQueryDataWithAlias(alias)) {
      return
    }
    formCenterApi.getDynamicQueryDetail(alias).then(res => {
      commit('addCustomQueryData', res)
    })
  },
  getCustomDialog({ commit, state, getters }, alias) {
    if (getters.hasCustomDialogDataWithAlias(alias)) {
      return
    }
    formCenterApi.getDynamicQueryDetail(alias).then(res => {
      commit('addCustomDialogData', res)
    })
  },
  //批量更新
}

const mutations = {
  addCustomQueryData(state, data) {
    if (data && data.alias) {
      Vue.set(state.customQueryData, data.alias, data)
    }
  },
  addCustomDialogData(state, data) {
    if (data && data.alias) {
      Vue.set(state.customDialogData, data.alias, data)
    }
  },
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}

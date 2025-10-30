export default {
  state: () => {
    userInfo: null
  },
  mutations: {
    'UPDATE_USER_INFO' (state, userInfo) {
      state.userInfo = userInfo
    }
  },
  actions: {
    updateUserInfo ({ commit }, userInfo) {
      commit('UPDATE_USER_INFO', userInfo)
    }
  },
  getters: {
    userInfo: (state) => {
      return state.userInfo
    }
  }
}

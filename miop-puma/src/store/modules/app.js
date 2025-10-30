const state = {
  routerQueue: [],
  sidebar: {
    opened: true,
    withoutAnimation: false,
  },
}

const getters = {}

const actions = {
  closeSideBar({ commit }, { withoutAnimation }) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleSideBar({ commit }) {
    commit('TOGGLE_SIDEBAR')
  },
  toggleDevice({ commit }, device) {
    commit('TOGGLE_DEVICE', device)
  },
}

const mutations = {
  pushRoute(state, val) {
    state.routerQueue.push(val)
  },
  popRoute(state) {
    state.routerQueue.pop()
  },
  TOGGLE_SIDEBAR: (state) => {
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
  },
  CLOSE_SIDEBAR: (state, withoutAnimation) => {
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}

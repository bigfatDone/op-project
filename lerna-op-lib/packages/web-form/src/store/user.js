import uc from '@/api/uc.js'

const state = {
  currentUser: null,
  // FIXME: 将所有currentUserDetail的使用都替换成currentUser
  currentUserDetail: null,
  currentOrgDetail: null,
  pagination: {}, //分页参数
  total: 0, //列表数据总条数
}

const getters = {}

const actions = {
  // 加载当前用户详情
  loadCurrentUser({ commit, state, dispatch }) {
    return new Promise(async (resolve, reject) => {
      if (state.currentUser) {
        resolve(state.currentUser)
        return
      }
      Promise.all([uc.loadCurrentUser(), uc.getUserBelongClassify()])
        .then(async resList => {
          const [userData, classifyData] = resList
          let userInfo = null

          if (userData.status !== false) {
            userInfo = userData
          }
          if (classifyData) {
            userInfo.allBelongClassify = classifyData
          }
          commit('setCurrentUser', userInfo)
          resolve(userData)
        })
        .catch(msg => {
          commit('clearCurrentUser')
          reject(msg)
        })
    })
  },
  // 更新每页下拉显示数据
  setPaginationSize({ commit, state }, size) {
    commit('setPaginationSize', size)
  },
  // 更新第几页
  setPaginationPageNum({ commit, state }, currentPage) {
    commit('setPaginationPageNum', currentPage)
  },
}

const mutations = {
  setCurrentUser(state, current) {
    state.currentUser = current
  },
  clearCurrentUser(state) {
    state.currentUser = null
  },
  setPagination(state, pagination) {
    state.pagination = pagination
  },
  setPaginationSize(state, size) {
    state.pagination.pageSize = size
  },
  setPaginationPageNum(state, currentPage) {
    state.pagination.page = currentPage
  },
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}

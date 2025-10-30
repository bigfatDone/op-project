// import { isUndefined, formatDate } from '@/utils/tools.js'
// import { request } from '@/services'
// import Storage from '@/utils/storage.js'
// import { Modal, Toast } from '@/utils/dialog'

// crm模块
const state = {
  // 当前查看的客户信息（服务号）
  customer: null,
  potential: null,
  report: null,
  // 来源渠道列表
  sourceChannelList: [],
  sourceChannelListFormat: []
}

const getters = {
  customerInfo(state) {
    return state.customer
  },
  potentialCustomerInfo(state) {
    return state.potential
  },
  reportInfo(state) {
    return state.report
  },
  serviceNoInfo(state) {
    return state.customer ? state.customer.serviceNoInfo : null
  },
  sourceChannelList(state) {
    return state.sourceChannelList
  }
}

const mutations = {
  // 查看
  visitCustomer(store, customer) {
    store.customer = customer
  },
  visitPotentialCustomer(store, potential) {
    store.potential = potential
  },
  visitReport(store, report) {
    store.report = report
  },
  setSourceChannelList(store, list) {
    store.sourceChannelList = list
  },
  setSourceChannelListFormat(store, list) {
    store.sourceChannelListFormat = list
  }
}

const actions = {
  async getSourceChannelList({ commit, dispatch }) {
    commit('setSourceChannelList', [])
    commit('setSourceChannelListFormat', [])
    const data = await dispatch('getDictHierarchyCacheList', { type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL' }, { root: true })
    const { ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL } = data
    const sourceChannelList = ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL.reduce((prev, next) => {
      const composeDescription = next.composeDescription
      if (next.composeIsAvailable === 1 && composeDescription) {
        if (prev[composeDescription]) {
          prev[composeDescription].value.push(next.composeDictValues)
        } else {
          prev[composeDescription] = { label: next.composeDescription, value: [next.composeDictValues] }
        }
      }
      return prev
    }, {})
    commit('setSourceChannelList', sourceChannelList)
    const sourceChannelListFormat = Object.keys(sourceChannelList).reduce((prev, next) => {
      const value = sourceChannelList[next]?.value || []
      prev.push({ label: next, value: value.join(',') })
      return prev
    }, [])
    commit('setSourceChannelListFormat', sourceChannelListFormat)
  }
  // initFavorite({ commit }, params) {
  //   const favor = Storage.getItem(CUSTOMER_FAVORITE)
  //   commit('initFavorite', favor)
  // }
}

export default {
  state,
  mutations,
  getters,
  actions
}

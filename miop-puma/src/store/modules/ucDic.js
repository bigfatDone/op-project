import uc from '@/api/uc'
import { DicType } from '@/helper/constant'
const state = {
  dics: null,
}

const getters = {}

const actions = {
  async getDicsFromUc({ commit }) {
    let _dics = {}
    const data = await uc.getDicfromUc({
      dictTypeList: Object.values(DicType),
    })
    for (let item of data) {
      if (!_dics[item.type]) {
        _dics[item.type] = []
      }
      _dics[item.type].push(item)
    }
    commit('SET_UC_DICS', _dics)
    console.log(_dics)
    return _dics
  },
}

const mutations = {
  SET_UC_DICS(state, data) {
    state.dics = data
  },
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}

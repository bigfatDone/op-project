import uc from '@/api/uc'
const state = {
  dictObj: null,
  cacheUcDic: {},
}

const getters = {
  getAllDics: state => {
    const _list = []
    Object.values(state.cacheUcDic).forEach(val => {
      _list.push(...val)
    })
    return _list
  },
}

const actions = {
  actionLoadDic({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (state.dictObj) {
        resolve(state.dictObj)
        return
      }
      let storageDic = sessionStorage.getItem('webFormUcenterDic')
      if (storageDic) {
        storageDic = JSON.parse(storageDic)
        resolve(storageDic)
        commit('mutationDic', storageDic)
        return
      }
      let dictTypeList = [
        'ROOT_market_classify',
        'ROOT_MARKETLEVEL',
        'ROOT_AGENT_TYPE',
        'ROOT_brand',
        'ROOT_category',
        'ROOT_MARKET_POST_TYPE',
      ]
      uc.getUcDics({ dictTypeList: dictTypeList }).then(res => {
        if (res) {
          sessionStorage.setItem('webFormUcenterDic', JSON.stringify(res))
          resolve(res)
          commit('mutationDic', res)
        } else {
          this.$message.error(res.message)
          reject(res)
        }
      })
    })
  },
  async getUcDics({ commit, state }, keys) {
    const _dicList = []
    const getDicFromApiKeys = []
    // 判断vuex是否已经有缓存
    for (let key of keys) {
      if (state.cacheUcDic[key]) {
        _dicList.push(...state.cacheUcDic[key])
      } else {
        getDicFromApiKeys.push(key)
      }
    }
    // 如果还有需要请求接口的，就去请求ucApi
    if (getDicFromApiKeys.length > 0) {
      const dics = await uc.getUcDics(getDicFromApiKeys)
      commit('setCacheDic', {
        keys: getDicFromApiKeys,
        list: dics,
      })
      _dicList.push(...dics)
    }
    return _dicList
  },
}

const mutations = {
  mutationDic(state, dictObj) {
    state.dictObj = dictObj
  },
  setCacheDic(state, payload) {
    const { keys, list } = payload
    const _tempObj = {}
    list.forEach(item => {
      if (!_tempObj[item.type]) {
        _tempObj[item.type] = []
      }
      _tempObj[item.type].push(item)
    })
    for (let key of keys) {
      if (!state.cacheUcDic[key] && _tempObj[key]) {
        state.cacheUcDic[key] = _tempObj[key]
      }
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

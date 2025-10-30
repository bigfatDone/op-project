import { getSystemInfo, getLocation, coordinateToAddress } from '@/utils/uniapi'
import { asyncRequest } from '@/services'
import { request } from '@/services'
import { isArray, deepClone, merge, isUndefined, formatDate } from '@/utils/tools'
import getEnvironmentInfo from './getEnvironmentInfo'

const state = {
  loadingVisible: false,
  systemInfo: null, // 系统信息
  environmentInfo: null, // 环境变量获取
  chooseLocation: {
    // 选中的城市。
    cityName: '',
    adCode: '',
    address: ''
  },
  location: {
    ready: false, // 是否已经初始化
    latitude: '',
    longitude: '',
    cityName: '',
    adCode: ''
  },
  dictMap: null // 字典信息map对象
}

const mutations = {
  setUpdateLoading(state, value) {
    state.loadingVisible = value
  },
  setSystemInfo(state, value) {
    state.systemInfo = value
  },
  setEnvironmentInfo(state, value) {
    state.environmentInfo = value
  },
  setLocation(state, value) {
    Object.assign(state.location, value)
  },
  setChooseLocation(state, value) {
    state.chooseLocation = value
  },
  setDictMap(state, value) {
    state.dictMap = value
  }
}

const getters = {
  systemInfo() {
    return state.systemInfo
  },
  environmentInfo() {
    return state.environmentInfo
  },
  chooseLocation() {
    return state.chooseLocation
  },
  location() {
    return state.location
  },
  dictMap() {
    return state.dictMap
  },
  // 根据code获取字典名称
  getDictCodeName: (state, getters) => (key, code) => {
    if (!state.dictMap) {
      console.log('字典未初始化')
      return ''
    }
    const list = state.dictMap[key] || []
    const find = list.find((dict) => dict.code === code)
    return find ? find.label : ''
  },
  // 根据value获取字典名称
  getDictNameByValue: (state) => (key, value) => {
    if (value === undefined || value === null) {
      return ''
    }
    if (!state.dictMap) {
      console.log('字典未初始化')
      return value
    }
    const list = state.dictMap[key] || []
    const find = list.find((dict) => dict.value === value)
    return find ? find.label : value
  }
}

const actions = {
  showLoading({ commit }, value) {
    commit('setUpdateLoading', value)
  },
  async getSystemInfo({ commit }) {
    const systemInfo = await getSystemInfo()
    commit('setSystemInfo', systemInfo)
    const environmentInfo = await getEnvironmentInfo(systemInfo)
    commit('setEnvironmentInfo', environmentInfo)
  },
  // 获取渠道来源字典
  async selectDictMapByCon({ commit }, { dictTypeList, restart = true }) {
    return new Promise(async (resolve, reject) => {
      let dictMapData = state.dictMap
      commit('setDictMap', dictMapData) // 补充刷新
      // 如果字典map对象中存在数据 则跳过请求
      let _params = deepClone(dictTypeList)
      _params = isArray(_params) ? _params : [_params]
      if (dictMapData && !restart) {
        _params = _params.reduce((prev, next) => {
          if (!dictMapData[next] || !dictMapData[next].length) {
            prev.push(next)
          }
          return prev
        }, [])
      }

      if (!_params || !_params.length) {
        const curDictData = dictTypeList.reduce((prev, next) => {
          prev[next] = isUndefined(dictMapData[next]) ? [] : dictMapData[next]
          return prev
        }, {})
        resolve(curDictData)
        return
      }
      try {
        const { status, data } = await request('common/selectDictMapByCon', { dictTypeList: _params }, { hasToast: false })
        if (!status) {
          return
        }
        dictMapData = merge(dictMapData || {}, data)
        commit('setDictMap', dictMapData)

        const curDictData = dictTypeList.reduce((prev, next) => {
          prev[next] = isUndefined(dictMapData[next]) ? [] : dictMapData[next]
          return prev
        }, {})
        resolve(curDictData)
      } catch (error) {
        console.error('selectDictMapByCon error', error)
      }
    })
  },
  // 获取渠道来源字典简单用法
  /**
   *
   * @param {Object} commit
   * @param {Object} params
   * params: {
   *  type: 'ROOT_MTDS_***', // 获取字典的类型
   *  // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
   *  restart: '' // 是否强制从接口获取
   * }
   * @returns Array
   */
  async getDictSimple({ dispatch }, { type, restart = true }) {
    return new Promise(async (resolve) => {
      const data = await dispatch('selectDictMapByCon', { dictTypeList: [type], restart })
      if (data[type]) {
        resolve(data[type])
      } else {
        resolve([])
      }
    })
  },
  /**
   * @param {Object} commit
   * @param {Object} params
   * params: {
   *  type: 'ROOT_MTDS_***', // 获取字典的类型
   *  // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
   *  restart: '' // 是否强制从接口获取
   * }
   * @returns Array
   * @desc 获取字典层级关联类型 和上面的获取字典方法不同 这里获取的是字典层级关联类型 在UC中可以查看此配置
   */
  async getDictHierarchyCacheList({ commit }, { type, restart = true }) {
    return new Promise(async (resolve) => {
      let dictMapData = state.dictMap
      // 如果字典map对象中存在数据 则跳过请求
      let _params = [type]
      if (dictMapData && !restart) {
        _params = _params.reduce((prev, next) => {
          if (!dictMapData[next] || !dictMapData[next].length) {
            prev.push(next)
          }
          return prev
        }, [])
      }

      if (!_params || !_params.length) {
        const curDictData = [type].reduce((prev, next) => {
          prev[next] = isUndefined(dictMapData[next]) ? [] : dictMapData[next]
          return prev
        }, {})
        resolve(curDictData)
        return
      }
      try {
        const { status, data } = await request('customer/getDictHierarchyCacheList', { type }, { hasToast: false })
        if (!status) {
          return
        }
        const newData = {}
        newData[type] = data
        dictMapData = merge(dictMapData || {}, newData)
        commit('setDictMap', dictMapData)

        const curDictData = [type].reduce((prev, next) => {
          prev[next] = isUndefined(dictMapData[next]) ? [] : dictMapData[next]
          return prev
        }, {})
        resolve(curDictData)
      } catch (error) {
        console.error('getDictHierarchyCacheList error', error)
      }
    })
  },
  /**
   *  互动轨迹上报
   *  默认分享type = 'share', 并且7天
  this.addInteractTrail({
    identityId,
    mtdsId,
    businessCode,
    actionDescParams
  })
   *
   */
  async addInteractTrail({ commit }, { type = 'share', followDay = 7, identityId = '', mtdsId, businessCode, actionDescParams = [] }) {
    if (!identityId || !mtdsId) {
      return
    }
    if (type === 'share') {
      const day = formatDate(new Date().getTime() + followDay * 24 * 60 * 60 * 1000, 'yyyy-MM-dd')
      actionDescParams.push(day)
    }
    await asyncRequest('common/addInteractTrail', {
      identityId,
      mtdsId,
      businessCode,
      topicId: identityId,
      actionDescParams
    })
  },

  // 初始化定位信息。
  async initLocation({ dispatch, commit }, restart = false) {
    return new Promise(async (resolve) => {
      if (!restart && state.location.ready) {
        return resolve(state.location)
      }
      try {
        const location = await getLocation()
        const { latitude, longitude } = location
        commit('setLocation', { latitude, longitude })
        const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
        if (status) {
          const choose = {
            adcode: regeocode.addressComponent.adcode.substring(0, 4),
            cityName: regeocode.addressComponent.city.replace(/市|区|县/g, ''),
            address: regeocode.formatted_address
          }
          commit('setLocation', { ...regeocode.addressComponent, ...choose })
          commit('setChooseLocation', choose)
        }
      } catch (e) {
        console.error('initLocation error', e)
      } finally {
        commit('setLocation', { ready: true })
        resolve(state.location)
      }
    })
  }
}

export default {
  state,
  mutations,
  getters,
  actions
}

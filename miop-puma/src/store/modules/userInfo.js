import uc from '@/api/uc.js'
import routes from '@/router/routes'
import { toTree } from '@/helper/tool'
import { hrefMapItem, get } from '@/router/middleware/utils'
import { isDevelopment } from '@/helper/env'

const state = {
  currentUser: null,
  currentPermissionList: null,
  routes: [],
}

const getters = {
  hasPermission:
    (state) =>
    (key, appCode = 'PUMA') => {
      if (state.currentPermissionList && state.currentPermissionList[appCode]) {
        return state.currentPermissionList[appCode].includes(key)
      } else {
        return false
      }
    },
}

const actions = {
  async loadCurrentUser({ commit, state, dispatch }) {
    if (state.currentUser) {
      await dispatch('getPermissionList')
      return state.currentUser
    }
    try {
      const user = await uc.loadCurrentUser({ platformType: '' })
      if (typeof user === 'string') {
        commit('CLEAR_CURRENT_USER')
        return null
      }
      sessionStorage.setItem('currentUser', JSON.stringify(user))
      commit('SET_CURRENT_USER', user)
      await dispatch('getPermissionList')
      return user
    } catch (error) {
      commit('CLEAR_CURRENT_USER')
      return null
    }
  },
  getPermissionList({ commit, state }) {
    return new Promise((resolve) => {
      if (state.currentPermissionList && state.routes.length > 0) {
        return
      }
      uc.getUserMenuListByUserId({
        userId: state.currentUser.globalId,
        platformType: process.env.VUE_APP_UC_APPTYPE,
      }).then((res) => {
        const _permissionList = {}
        // 获取按钮权限
        res.forEach((item) => {
          if (item.platformType && !_permissionList[item.platformType]) {
            _permissionList[item.platformType] = []
          }
          if (item.permission && item.permission !== 'view' && item.permission !== 'DETAILS' && item.platformType) {
            _permissionList[item.platformType].push(item.permission)
          }
        })
        commit('SET_PERMISSION_LIST', _permissionList)
        // 获取菜单
        /**
         * 将routes的数据转换成以href为key，obj为value的对象结构
         * {
         *   'example/list': item
         * }
         */
        const myRoutes = hrefMapItem(routes)

        // 过滤接口返回的菜单权限list
        const _menuList = res.reduce((prev, next) => {
          let _route = myRoutes[next.href]
          if (!!next.isShow && _route) {
            let item = {}
            item.path = get(['path'], _route)
            if (get(['hidden'], _route)) {
              item.hidden = get(['hidden'], _route)
            }
            if (get(['alwaysShow'], _route)) {
              item.alwaysShow = get(['alwaysShow'], _route)
            }
            if (get(['redirect'], _route)) {
              item.redirect = get(['redirect'], _route)
            }
            item.meta = get(['meta'], _route)
            item.meta.title = next.name || get(['meta', 'title'], _route)
            item.href = get(['meta', 'href'], _route)
            item.name = get(['name'], _route)
            item.id = next.id
            item.parentId = next.parentId
            item.sort = next.sort
            prev.push(item)
          }
          return prev
        }, [])
        const menusTree = toTree(_menuList, 'id', 'parentId', {
          sort: (a, b) => a.sort - b.sort,
        })
        commit('SET_ROUTES', isDevelopment ? routes : menusTree)
        resolve(menusTree)
      })
    })
  },
}

const mutations = {
  SET_CURRENT_USER(state, current) {
    state.currentUser = current
  },
  CLEAR_CURRENT_USER(state) {
    state.currentUser = null
  },
  SET_PERMISSION_LIST(state, list) {
    state.currentPermissionList = list
  },
  SET_ROUTES(state, tree) {
    state.routes = tree
  },
}

export default {
  namespaced: true,
  state,
  getters,
  actions,
  mutations,
}

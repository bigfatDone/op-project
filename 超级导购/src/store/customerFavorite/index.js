import { CUSTOMER_FAVORITE } from '@/utils/_var.js'
import { isUndefined, formatDate } from '@/utils/tools.js'
// import { request } from '@/services'
import Storage from '@/utils/storage.js'
// import { Modal, Toast } from '@/utils/dialog'

// 客户喜欢（购物车）模块
const state = {
  // 已分组的客户喜欢的案例保留两周
  favoriteGroupByCustomer: [],
  // 未分组的客户喜欢的案例只保留3天
  favoriteJustAdded: []
}

const saveCustomerFavorite = function () {
  Storage.setItem(CUSTOMER_FAVORITE, state)
}

const getters = {
  // 客户列表
  favoriteGroupByCustomer(state) {
    return state.favoriteGroupByCustomer
  },
  favoriteJustAdded(state) {
    return state.favoriteJustAdded
  },
  // 未分组的时间分类
  // 按日期分组
  favoriteJustAddedGroupByDate(state) {
    const rs = []
    let date = null
    // 此处需要按时间顺序排序的列表 理论上应该添加的时候就是时间顺序，不需要额外处理
    for (let i = 0; i < state.favoriteJustAdded.length; i++) {
      const item = state.favoriteJustAdded[i]
      const itemDate = formatDate(item.date, 'yyyy-MM-dd')
      if (date !== itemDate) {
        date = itemDate
        rs.unshift({
          date,
          list: [item]
        })
      } else {
        rs[0].list.unshift(item)
      }
    }
    return rs
  },
  // 按时间每小时分组
  favoriteJustAddedGroupByHour(state) {
    const rs = []
    let date = null
    // 此处需要按时间顺序排序的列表 理论上应该添加的时候就是时间顺序，不需要额外处理
    for (let i = 0; i < state.favoriteJustAdded.length; i++) {
      const item = state.favoriteJustAdded[i]
      const itemDate = formatDate(item.date, 'yyyy-MM-dd HH时')
      if (date !== itemDate) {
        date = itemDate
        rs.unshift({
          date,
          list: [item]
        })
      } else {
        rs[0].list.unshift(item)
      }
    }
    return rs
  }
}

const mutations = {
  initFavorite(store, favor) {
    // const favor = Storage.getItem(CUSTOMER_FAVORITE)
    if (favor && !isUndefined(favor)) {
      store.favoriteGroupByCustomer = favor.favoriteGroupByCustomer
      store.favoriteJustAdded = favor.favoriteJustAdded
    }
  },
  // 添加到未分组列表
  addFavorite(store, value) {
    let index
    switch (value.shareType) {
      case 'case':
        index = store.favoriteJustAdded.findIndex((x) => x.caseId === value.caseId)
        break
      case 'product':
        index = store.favoriteJustAdded.findIndex((x) => x.articleId === value.articleId)
        break
      default:
        break
    }
    if (index > -1) {
      store.favoriteJustAdded.splice(index, 1)
    }
    store.favoriteJustAdded.push({
      date: new Date().getTime(),
      ...value
    })
    saveCustomerFavorite()
  },
  // 重组添加到未分组，需要按时间添加到对应位置
  addFavoriteByTime(store, value) {
    // store.favoriteJustAdded.push(value)
    const index = store.favoriteJustAdded.findIndex((x) => x.date > value.date)
    store.favoriteJustAdded.splice(index, 0, value)
  },
  // 在未分组列表中勾选删除
  removeFavorite(store, ids) {
    for (const id of ids) {
      const index = store.favoriteJustAdded.findIndex((x) => x.date === id)
      if (index > -1) {
        store.favoriteJustAdded.splice(index, 1)
      }
    }
    saveCustomerFavorite()
  },
  // 在未分组列表中勾选删除
  removeFavoriteByIdAndType(store, { ids, shareType }) {
    for (const id of ids) {
      let index = -1
      switch (shareType) {
        case 'case':
          index = store.favoriteJustAdded.findIndex((x) => x.caseId === id)
          break
        case 'localcase':
          index = store.favoriteJustAdded.findIndex((x) => x.id === id)
          break
        default:
      }
      if (index > -1) {
        store.favoriteJustAdded.splice(index, 1)
      }
    }
    saveCustomerFavorite()
  },
  // 在未分组列表中勾选分组
  groupFavorite(store, { name, ids }) {
    // 将元素取出
    const list = store.favoriteJustAdded.filter((x) => ids.includes(x.id))
    // 添加到分组中
    store.favoriteGroupByCustomer.push({
      name,
      date: new Date().getTime(),
      list
    })
    // 删除未分组中的元素
    mutations.removeFavorite(store, ids)
  },
  // 将已分组列表中item移动到未分组(不传ids的时候解散group并且全部转移到未分组)
  cancelFavoriteGroup(store, { date, ids }) {
    const find = store.favoriteGroupByCustomer.find((x) => x.date === date)
    if (!find) {
      return false
    }
    const list = !ids || ids.length === 0 ? find.list : find.list.filter((x) => ids.includes(x.id))
    list.forEach((x) => {
      mutations.addFavoriteByTime(store, x)
    })
    if (!ids || ids.length === 0 || ids.length === find.list.length) {
      mutations.removeFavoriteGroup(store, date)
    }
    saveCustomerFavorite()
  },
  // 删除分组
  removeFavoriteGroup(store, date) {
    const index = store.favoriteGroupByCustomer.findIndex((x) => x.date === date)
    if (index > -1) {
      store.favoriteGroupByCustomer.splice(index, 1)
    }
    saveCustomerFavorite()
  }
  // 将已分组列表中勾选删除
}

const actions = {
  initFavorite({ commit }, params) {
    const favor = Storage.getItem(CUSTOMER_FAVORITE)
    commit('initFavorite', favor)
  }
  // 如果以后添加了接口 可以将每个mutations重新封装一层action。
}

export default {
  state,
  mutations,
  getters,
  actions
}

import { USERINFO, ACCESS_TOKEN, WX_APPID, DOMAIN_URL_WHITE } from '@/utils/_var.js'
import { wxLogin, reloadPage, toLoginPage, jumpTo, getCurrentPageInfo, getCurPage } from '@/utils/uniapi.js'
import { isUndefined, isArray, initDateTime, deepClone, removeURLParameter, removeUserinfo, waitForUserInfo } from '@/utils/tools.js'
import { request, asyncRequest } from '@/services'
import { showLoading, hideLoading } from '@/utils/loading.js'
import { EventBus } from '@/utils/eventBus'
import Storage from '@/utils/storage.js'
import { Modal, Toast, Alert } from '@/utils/dialog'
import env from '@/utils/env'

const state = {
  token: null,
  isBindMp: '', // 当前微信是否绑定主用户
  userInfo: null,
  chargingRole: '', // 空:未加载、paid已缴费、apply申请、open开通、fail加载失败
  chargingFnDisabled: false, // 是否必须收费（禁用功能）
  chargingObj: {
    actionType: null,
    disabled: null,
    dontNotify: true, // 是否不通知
    existPay: null,
    expireDt: null, // vip过期时间
    startPayTime: null // 支付过期时间(开始收费时间)
  },
  freeFnList: [], // 免费功能列表
  accountList: [], // 主用户下所有账号
  newCustomerCount: {
    zbdsCustomerCount: 0,
    customerCount: 0,
    potentialCustomerCount: 0
  },
  customerWeixinInfo: null,
  workPermissionsList: null, // 导购工具权限permission数组
  workPermissionsMapList: null, // 导购工具权限permission map对象
  workNameMapList: null, // 导购工具权限name map对象
  permissionsTreeData: null, // 导购工具权限permission treeData

  userMenuHrefList: null, // 已经检查过的用户已有菜单
  userMenuPermissionList: null, // 已经检查过的用户已有权限
  domainInfo: null,
  hasNewData: null, // 标签对应上新数据
  trainingLiveList: [], // 培训直播数据
  belongMarketClassifyList: [] //部门可见事业线范围
}
const _state = deepClone(state)
const clearStore = () => {
  Object.keys(_state).forEach((key) => {
    state[key] = _state[key]
  })
}

const mutations = {
  setToken(store, value) {
    store.token = value
  },
  setIsBindMp(store, value) {
    store.isBindMp = value
  },
  setUserInfo(store, value) {
    store.userInfo = value
  },
  setChargingRole(store, value) {
    // console.log('setChargingRole', value)
    store.chargingRole = value.role
    store.freeFnList = value.freeFnList
    store.chargingFnDisabled = ['apply', 'open'].includes(value.role) && value.disabled
    store.chargingObj = value
  },
  setAccountList(store, value) {
    store.accountList = value
  },
  setBelongMarketClassifyList(store, value) {
    store.belongMarketClassifyList = value
  },
  setCustomerWeixinInfo(store, value) {
    store.customerWeixinInfo = value
  },
  setWorkPermissions(store, value) {
    store.workPermissionsList = value
  },
  setWorkPermissionsMap(store, value) {
    store.workPermissionsMapList = value
  },
  setWorkNameMap(store, value) {
    store.workNameMapList = value
  },
  setPermissionsTreeData(store, value) {
    store.permissionsTreeData = value
  },
  setUserMenuHrefList(store, data) {
    // store.userMenuHrefList = value
    store.userMenuHrefList = Object.keys(data || {}).map((key) => ({ label: key, value: data[key] }))
  },
  setUserMenuPermissionList(store, data) {
    // store.userMenuPermissionList = value
    store.userMenuPermissionList = Object.keys(data || {}).map((key) => ({ label: key, value: data[key] }))
  },
  setNewCustomerCount(store, value) {
    store.newCustomerCount = value
  },
  setDomainInfo(store, value) {
    store.domainInfo = value
  },
  setHasNewData(store, value) {
    store.hasNewData = value
  },
  setTrainingLiveList(store, value) {
    store.trainingLiveList = value
  }
}

const getters = {
  token() {
    return state.token
  },
  isBindMp() {
    return state.isBindMp
  },
  userInfo() {
    return state.userInfo
  },
  chargingRole() {
    return state.chargingRole
  },
  chargingFnDisabled() {
    return state.chargingFnDisabled
  },
  freeFnList() {
    return state.freeFnList
  },
  accountList() {
    return state.accountList
  },
  newCustomerCount() {
    return state.newCustomerCount
  },
  customerWeixinInfo() {
    return state.customerWeixinInfo
  },
  workPermissionsList() {
    return state.workPermissionsList || []
  },
  workPermissionsMapList() {
    return state.workPermissionsMapList || {}
  },
  workNameMapList() {
    return state.workNameMapList || {}
  },
  permissionsTreeData() {
    return state.permissionsTreeData || []
  },
  domainInfo() {
    return state.domainInfo
  },
  hasNewData() {
    return state.hasNewData
  },
  userMenuHref() {
    return Object.fromEntries((state.userMenuHrefList || []).map((x) => [x.label, x.value]))
  },
  userMenuPermission() {
    return Object.fromEntries((state.userMenuPermissionList || []).map((x) => [x.label, x.value]))
  },
  userMenuHrefList() {
    return Object.fromEntries(state.userMenuHrefList.map((x) => [x.label, x.value]))
  },
  trainingLiveList() {
    return state.trainingLiveList
  },
  belongMarketClassifyList() {
    return state.belongMarketClassifyList
  }
}
const actions = {
  // 校验弱密码
  async checkSimplePassword() {
    return new Promise(async (resolve, reject) => {
      const { status, data } = await request('common/checkAccountSimplePassword')
      if (!status) {
        reject(false)
      }
      if (data.isSimplePassword) {
        Modal({
          title: '温馨提示',
          content: '安全提示：系统检测到您的账号存在风险，请加强密码保护，重新设置密码?',
          cancelText: '退出登录',
          confirmText: '修改密码',
          confirm: async () => {
            jumpTo({
              name: 'modifyPassword',
              params: {
                authorizeIdentityType: data.authorizeIdentityType
              }
            })
          },
          complete: async () => {
            resolve(true)
          }
        })
      } else {
        resolve(false)
      }
    })
  },
  // 检测当前应用是否已绑定 是则直接登录
  async autoLogin({ commit }) {
    const accrssToken = Storage.getItem(ACCESS_TOKEN)
    if (accrssToken) {
      await actions.userInfoInit({ commit })
      return
    }
    try {
      const wxCode = await wxLogin()
      if (!wxCode) {
        return
      }
      const params = {
        tpPlatform: 'mp-weixin',
        tpPlatformId: WX_APPID,
        tpAuthCode: wxCode
      }
      const { status, data } = await request('common/thirdPartyLogin', params, { hasToast: false, loading: true })
      if (!status) {
        toLoginPage()
        return
      }
      Storage.setItem(ACCESS_TOKEN, data.token)
      commit('setToken', data.token)
      if (data && data.authorizeStatus === 'INACTIVATED') {
        hideLoading()
        Alert(
          '温馨提示：当前手机号存在未激活账号，可点击以下链接激活账号',
          () => {
            jumpTo({
              name: 'my-account-activation-mobile',
              params: {
                token: data.token
              }
            })
          },
          '去激活'
        )
        return
      }
      await actions.userInfoInit({ commit }, { isReload: true })
    } catch (error) {
      console.error('thirdPartyLogin error', error)
    }
  },
  // 第三方应用绑定
  bindThirdParty({ commit }, params) {
    return new Promise(async (resolve, reject) => {
      try {
        const wxCode = await wxLogin()
        if (!wxCode) {
          console.error('bindThirdParty: wxCode不存在')
          return
        }
        const userInfo = Storage.getItem(USERINFO)
        if (!userInfo || !userInfo.id) {
          console.error('bindThirdParty: 用户信息不存在')
          return
        }
        const params = {
          type: 'SPTLH5002_WX_MINI_APP',
          appid: WX_APPID,
          openid: '',
          unionid: '',
          mainUserId: userInfo.mainUserId,
          authenticationCode: '',
          authCode: wxCode
        }
        // 不管是否绑定成功
        await request('common/bindThirdParty', { thirdPartyBindCmd: params })
        // 设置应用绑定
        commit('setIsBindMp', 'YES')
        resolve()
      } catch (error) {
        resolve()
        console.error('bindThirdParty error', error)
      }
    })
  },
  // 获取用户信息
  async userInfoInit({ commit }, options = { hasToast: false }) {
    // 是否跳转到登录页
    const isLogin = !!options?.isLogin
    // 是否需要刷新当前页面
    const isReload = !!options?.isReload
    const loginPageParams = options?.loginPageParams

    // 清除学习地图信息
    Storage.removeItem('studyMapList')
    try {
      options?.hasToast && showLoading('获取用户信息')
      const rs = await request('common/getCurrentUser', { platformType: 'MTDS' }, { hasToast: options.hasToast })
      const { status, data } = rs
      EventBus.$bi_collector.setUserInfo(data)
      EventBus.$bi_collector.submit({
        actionCode: 1001,
        behaviorId: `${new Date().getTime()}`,
        opCollectId: 'AUTH_USERINFO',
        actionInfo: {
          opCollectId: 'AUTH_USERINFO'
        }
      })

      if (!status) {
        hideLoading()
        return false
      }

      // 【超级导购对集团内部人员全开放，不做权限控制】https://www.tapd.cn/23181131/prong/stories/view/1123181131001145291
      // 登录用户为集团人员 并且不在营销线下
      // const belongMarketClassifyList = data?.belongMarketClassifyList || []
      const orgNo = data?.orgNo || ''
      // const isGroupNotMarketingLine = orgNo.toLocaleUpperCase() === 'OPPEIN.COM' && !belongMarketClassifyList.length
      const isGroupNotMarketingLine = orgNo.toLocaleUpperCase() === 'OPPEIN.COM'

      const userInfoData = data
      userInfoData.isGroupNotMarketingLine = !!isGroupNotMarketingLine

      commit('setUserInfo', userInfoData)
      Storage.setItem(USERINFO, userInfoData)

      actions.getAccountList({ commit })
      actions.getChargingRole({ commit }) // 获取是否已缴费
      actions.selectNewCustomerCount({ commit })
      actions.getWorkUcPermissions({ commit }, { isReload: true })

      hideLoading()

      if (isLogin) {
        if (loginPageParams && loginPageParams.url) {
          jumpTo({ url: decodeURIComponent(loginPageParams.url), type: 'reLaunch' })
        } else {
          jumpTo({ name: 'home', type: 'reLaunch' })
        }
        return
      }

      // 刷新当前页面
      if (isReload) {
        reloadPage()
      }
      return true
    } catch (error) {
      hideLoading()
      console.error('getUserInfo error', error)
      return false
    }
  },
  async getChargingRole({ commit }) {
    const { status, data } = await request('home/softwarePay/existPay')
    const role = status ? (data.existPay || (data.expireDt && Date.now() < data.expireDt) ? 'paid' : data.actionType) : 'fail'
    const rs = {
      role,
      ...data,
      freeFnList: []
    }
    commit('setChargingRole', rs)
    if (state.chargingFnDisabled) {
      const { path } = getCurrentPageInfo()
      // console.log('pageInfo', path)
      // 判断跳转白名单
      const { page, h5, fn } = await request('user/getSoftwarePayPageWhiteList')
      // console.log('whiteList', whiteList)
      if (!page.includes(path)) {
        jumpTo({ name: 'home', type: 'reLaunch' })
      } else if (path === '/pages/common/h5') {
        const { options } = getCurPage()
        // console.log(options)
        const page = options.page ? decodeURIComponent(options.page) : ''
        if (!h5.some((x) => page.includes(x))) {
          jumpTo({ name: 'home', type: 'reLaunch' })
        }
      }
      rs.freeFnList = fn
      commit('setChargingRole', rs)
    }
    return role
  },
  async getAccountList({ commit }) {
    commit('setAccountList', [])
    const { status, data } = await request('common/queryAccountPosition', {})
    if (!status || !data.length) {
      return
    }
    commit('setAccountList', data)
  },
  async selectNewCustomerCount({ commit }) {
    try {
      const params = {
        createStartDt: initDateTime().startDate,
        createEndDt: initDateTime().endDate
      }
      const { status, data } = await request('customer/selectNewCustomerCount', params)
      if (!status || !data) {
        return
      }
      commit('setNewCustomerCount', data)
    } catch (error) {
      console.error(error)
    }
  },
  // 退出登录
  async setUserLogout({ commit }, params) {
    try {
      showLoading('正在退出...')
      // 小程序下退出登录的同时解绑第三方应用
      /* #ifdef MP-WEIXIN */
      await actions.unbindThirdPartyByMainUserId({ commit })

      Toast('已退出登录')
      /* #endif */
      removeUserinfo()
      clearStore()
      commit('setIsBindMp', 'NO')

      // 清除版本弹窗记录
      Storage.removeItem('checkShowTipTime')

      jumpTo({ name: 'home', type: 'reLaunch' })
    } catch (error) {
      hideLoading()
      console.error('getUserInfo error', error)
    }
  },
  /* 退出到登录页 */
  async setUserLogout2({ commit }, params) {
    try {
      //showLoading('正在退出...')
      // 小程序下退出登录的同时解绑第三方应用
      /* #ifdef MP-WEIXIN */
      await actions.unbindThirdPartyByMainUserId({ commit })
      /* #endif */

      removeUserinfo()
      clearStore()

      // 清除版本弹窗记录
      Storage.removeItem('checkShowTipTime')

      jumpTo({ name: 'login', type: 'reLaunch' })
    } catch (error) {
      hideLoading()
      console.error('getUserInfo error', error)
    }
  },
  // 第三方应用解绑
  async unbindThirdPartyByMainUserId({ commit }, params) {
    try {
      const wxCode = await wxLogin()
      if (!wxCode) {
        console.error('unbindThirdPartyByMainUserId: wxCode不存在')
        return
      }
      const userInfo = Storage.getItem(USERINFO)
      if (!userInfo || !userInfo.id) {
        console.error('unbindThirdPartyByMainUserId: 用户信息不存在')
        return
      }
      const params = {
        type: 'SPTLH5002_WX_MINI_APP',
        appid: WX_APPID,
        openid: '',
        unionid: '',
        mainUserId: userInfo.mainUserId,
        authenticationCode: '',
        authCode: wxCode
      }
      await request('common/unbindThirdPartyByMainUserId', { thirdPartyBindCmd: params })
      commit('setIsBindMp', 'NO')
    } catch (error) {
      console.error('bindThirdParty error', error)
    }
  },
  /**
   * 获取菜单
   * @param {Object} params 请求参数
   * @param {String} params.platformType 平台类型
   * @param {String} params.menuPermission 权限标识 对应UC权限配置 permission(权限标识)
   * @param {Boolean} params.treeFlag 是否返回树结构 默认false
   * @param {Boolean} params.filterRangeFlag 是否过滤事业线权限 默认true
   * @desc 此接口会返回匹配到的数据下面所有的N级数据
      const menuData = await this.getListMenuByAccount({
        menuPermission: '/service',
        treeFlag: true,
        filterRangeFlag: false
      })
   */
  async getListMenuByAccount({ commit }, params) {
    const options = params?.options || { hasToast: false, loading: false }
    delete params.options
    return new Promise(async (resolve) => {
      try {
        const userInfo = Storage.getItem(USERINFO)
        const orgNo = userInfo?.orgNo || ''
        let filterRangeFlag = params?.filterRangeFlag

        // 【关于放开优材营销线、智能家居项目部、家品及电器产品配套供应中心架构下内部人员的查看权限需求】 www.tapd.cn/42063545/prong/stories/view/1142063545001169321
        if (orgNo.toLocaleUpperCase() === 'OPPEIN.COM') {
          filterRangeFlag = false
          await actions.getAuthDataList({ commit }, userInfo?.departmentId)
          filterRangeFlag = state.belongMarketClassifyList?.length ? true : false
        }

        // 【集团账号权限变更需求】https://www.tapd.cn/23181131/prong/stories/view/1123181131001152960
        /* const constraintList = ['OP-YG0', 'OP-CG0', 'OP-DJG1', 'OP-MM0', 'OB-OBL1', 'OP-RZ0', 'OP-BNS0']
        const belongMarketClassifyList = userInfo?.belongMarketClassifyList || []
        // 集团账号部分营销人员过滤事业线。其他集团账号不过滤，放开全部内容。
        if (orgNo.toLocaleUpperCase() === 'OPPEIN.COM') {
          filterRangeFlag = false
          filterRangeFlag = belongMarketClassifyList.reduce((prev, next) => {
            if (constraintList.includes(next?.belongMarketClassify)) {
              prev = true
            }
            return prev
          }, filterRangeFlag)
        } */
        const _params = {
          accountId: userInfo?.id, // 用户ID
          platformType: params?.platformType || 'MTDS', // 平台类型
          menuPermission: params?.menuPermission || '', // 权限标识 Permission 可为空
          treeFlag: params?.treeFlag, // 是否树结构 默认false
          filterRangeFlag: filterRangeFlag // 是否过滤事业线权限 默认true
        }
        isUndefined(params.treeFlag) && delete params.treeFlag
        isUndefined(params.filterRangeFlag) && delete params.filterRangeFlag
        const { status, data } = await request('common/getListMenuByAccount', _params, options)
        if (!status) {
          return
        }
        resolve(data)
      } catch (error) {
        resolve([])
        console.error('getListMenuByAccount error', error)
      }
    })
  },
  async getAuthDataList({ commit }, departmentId) {
    try {
      commit('setBelongMarketClassifyList', [])
      const { status, data } = await request('common/getAuthDataList', {
        authType: 'oppein_department_search_scope',
        businessType: 'uc_department',
        businessId: departmentId
      })
      if (!status) {
        return
      }
      commit('setBelongMarketClassifyList', data)
    } catch (error) {
      console.error('getAuthDataList error', error)
    }
  },
  // 获取C端微信用户信息
  getCustomerWeixinInfo({ commit }, params) {
    return new Promise(async (resolve) => {
      const responseData = await asyncRequest('common/getCustomerWeixinInfo')
      const info = responseData?.data?.data || null
      commit('setCustomerWeixinInfo', info)
      resolve(info)
    })
  },
  // 根据业务类型判断当前商场是否白名单 - mtdsgroup 配置
  async getMaketWhiteByBussinessType({ commit }, businessType) {
    const { status, data } = await request('customer/checkWhitelist', {
      businessType: businessType,
      businessId: state.userInfo.orgNo
    })
    if (status && data) {
      return true
    }
    return false
  },
  // 获取工作台权限
  async getWorkUcPermissions({ commit }, options = { isReload: false }) {
    if (state.workPermissionsList && state.workPermissionsList.length && !options.isReload) {
      return
    }
    commit('setWorkPermissions', null)
    commit('setWorkPermissionsMap', null)
    commit('setWorkNameMap', null)
    commit('setPermissionsTreeData', null)
    commit('setUserMenuHrefList', null)
    commit('setUserMenuPermissionList', null)
    let permissionsData = await actions.getListMenuByAccount(
      { commit },
      {
        menuPermission: 'sale-tool-frontend',
        treeFlag: true,
        filterRangeFlag: true
      }
    )
    permissionsData = permissionsData ? permissionsData[0]?.children || [] : []

    const orgNo = state.userInfo?.orgNo || ''
    const isGroup = orgNo.toLocaleUpperCase() === 'OPPEIN.COM'
    const handleData = (menuList = [], type) => {
      return menuList.reduce(
        async (_prev, next) => {
          let isWhite = true
          // 橱柜13800目前只开放给白名单商场
          if (next?.permission === 'sale-tool-frontend/chugui13800') {
            isWhite = false
            if (!isGroup) {
              isWhite = await actions.getMaketWhiteByBussinessType({ commit }, 'sale_tool_price_package_market')
            }
          }
          // AI设计模块开放给白名单商场、集团用户
          if (next?.permission === 'sale-tool-frontend/kujialeai') {
            isWhite = false
            if (!isGroup) {
              isWhite = await actions.getMaketWhiteByBussinessType({ commit }, 'sale_tool_ai_design_market')
            } else {
              isWhite = true
            }
          }
          // 家配奖励开放给白名单商场 集团按照权限走
          if (next?.permission === 'sale-tool-frontend/jiapeijiangli') {
            isWhite = false
            if (!isGroup) {
              isWhite = await actions.getMaketWhiteByBussinessType({ commit }, 'home_package_entrance')
            } else {
              isWhite = true
            }
          }
          const prev = await _prev
          if (isWhite) {
            const children = next?.children || []
            const resultData = await handleData(children, type === 'group' ? 'app' : '')
            const _next = {
              href: next.href,
              icon: next.icon,
              id: next.id,
              name: next.name,
              param: next.param,
              permission: next.permission,
              iconColor: next.iconColor,
              isShow: next.isShow,
              children: resultData.dataList
            }
            prev.permissionsList.push(...resultData.permissionsList)
            prev.mapDataList = Object.assign(prev.mapDataList, resultData.mapDataList)
            prev.mapDataNameList = Object.assign(prev.mapDataNameList, resultData.mapDataNameList)
            if (type === 'group') {
              prev.dataList.push(_next)
            } else if (type === 'app' && _next.permission && +_next.isShow === 1) {
              prev.dataList.push(_next)
              // 把app菜单缓存起来 用于全局搜索应用
              if (_next.permission) {
                !prev.mapDataNameList[next.name] && (prev.mapDataNameList[next.name] = next)
              }
            }
            if (_next.permission) {
              prev.permissionsList.push(_next.permission)
              !prev.mapDataList[next.permission] && (prev.mapDataList[next.permission] = next)
            }
          }
          return prev
        },
        { dataList: [], permissionsList: [], mapDataList: {}, mapDataNameList: {} }
      )
    }
    const result = await handleData(permissionsData, 'group')
    // console.log('workPermissionsMap result', result)
    commit('setWorkPermissions', result.permissionsList)
    commit('setWorkPermissionsMap', result.mapDataList)
    commit('setWorkNameMap', result.mapDataNameList)
    commit('setPermissionsTreeData', result.dataList)
  },
  // 检测是否拥有菜单权限
  async checkUserMenuToPost({ commit }, params) {
    await waitForUserInfo()
    const { menuPlatformType, href, permission } = params
    const query = {
      userId: state?.userInfo?.id,
      menuPlatformType: menuPlatformType || 'MTDS'
    }
    if (!query.userId) {
      return null
    }
    if (href) {
      const menuHrefList = isArray(href) ? href : [href]
      Object.assign(query, { menuHrefList })
      // 检查是否已加载
      let rs = true
      for (let index = 0; index < menuHrefList.length; index++) {
        const h = menuHrefList[index]
        if (!(state.userMenuHrefList || []).some((x) => x.label === h)) {
          rs = false
          break
        }
      }
      if (rs) {
        return
      }
    } else if (permission) {
      const menuPermissionList = isArray(permission) ? permission : [permission]
      Object.assign(query, { menuPermissionList })
      // 检查是否已加载
      let rs = true
      for (let index = 0; index < menuPermissionList.length; index++) {
        const h = menuPermissionList[index]
        if (!(state.userMenuPermissionList || []).some((x) => x.label === h)) {
          rs = false
          break
        }
      }
      if (rs) {
        return
      }
    } else {
      Object.assign(query, params)
    }

    const { status, data } = await request('common/checkUserMenuToPost', query)
    if (!status) {
      Toast('请求权限失败，请重试')
      return null
    }
    if (!data) {
      return null
    }
    if (href) {
      commit('setUserMenuHrefList', data)
    } else if (permission) {
      commit('setUserMenuPermissionList', data)
    }
    return data
  },
  // 获取已配置的业务域名
  getDomainInfo({ commit }) {
    return new Promise(async (resolve) => {
      try {
        const { status, data, message } = await request(
          'common/getDomainInfo',
          {
            appid: env.appid,
            action: ''
          },
          { hasToast: false }
        )
        if (!status) {
          Toast(message)
          commit('setDomainInfo', 'error')
          return
        }
        commit('setDomainInfo', data || null)
        resolve(data || null)
      } catch (error) {
        console.error('getDomainInfo', error)
        commit('setDomainInfo', 'error')
      }
    })
  },
  // 获取上新数据
  async getHasNewData({ commit }) {
    /* 获取上新数据 */
    const { status, data } = await request('home/checkHasNewData', { hasToast: false })
    if (!status || !data) {
      return false
    }

    const newDataList = []
    Object.keys(data).map((key) => {
      if (key === 'TEMPLATE_CASE') {
        newDataList.push({
          key: key,
          value: data[key],
          permission: 'sale-tool/template-case'
        })
      } else if (key === 'DESIGN_CASE') {
        newDataList.push({
          key: key,
          value: data[key],
          permission: 'sale-tool/design-case'
        })
      }
    })
    commit('setHasNewData', newDataList)
  },
  // 检测当前访问第三方域名是否已配置 否则弹出提示
  async checkDomainUrlExist({ commit }, targetUrl) {
    return new Promise(async (resolve) => {
      if (
        // 过滤业务域名白名单
        DOMAIN_URL_WHITE.some((x) => targetUrl.includes(x)) ||
        // 未登录状态不校验业务域名
        !Storage.getItem(ACCESS_TOKEN)
      ) {
        return resolve(true)
      }

      let bizDomainList = state.domainInfo?.bizDomain || []
      if (!bizDomainList.length) {
        await actions.getDomainInfo({ commit })
        bizDomainList = state.domainInfo?.bizDomain || []
      }
      // 存在则放行
      if (bizDomainList.some((x) => targetUrl.includes(x))) {
        return resolve(true)
      }
      Modal({
        title: '温馨提示',
        content: `当前链接域名非小程序合作域名，无法在该页面打开。请复制链接后，请使用浏览器打开链接(${removeURLParameter(targetUrl)})`,
        cancelText: '取消',
        confirmText: '复制链接',
        confirm: async () => {
          uni.setClipboardData({
            data: targetUrl,
            success: () => {
              Toast('复制成功', 1500)
            }
          })
        },
        complete() {
          uni.navigateBack()
          resolve(false)
        }
      })
    })
  },
  // 短链访问记录上报
  async reportShortLinkVisit({ commit }, query) {
    const wxSession = Storage.getItem('WX_SESSION')
    if (!query.shortLinkCode || !wxSession) {
      return
    }
    request('common/shortlinkVisit', {
      shortLinkCode: query.shortLinkCode,
      openid: wxSession.openid
    })
  }
}

export default {
  state,
  mutations,
  getters,
  actions
}

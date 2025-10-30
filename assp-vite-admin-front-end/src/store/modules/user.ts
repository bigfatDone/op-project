/**
 * @description 登录、获取用户信息、退出登录、清除token逻辑，不建议修改
 */
import { useUcPermission } from '@oppein-component-plus/hooks'
import type { ASSPUserInfo } from '~/src/api/asspUser'
import { getUserBelongClassify, getUserInfo, logout } from '~/src/api/asspUser'
import { useTrack } from '~/src/composables/useTrack'
import type { UserModuleType } from '~/types/store'
import { useAclStore } from './acl'
import { useSettingsStore } from './settings'
import { useTabsStore } from './tabs'
import { redirectToLogin } from '/@/utils/query.ts'
import { isArray, isString } from '/@/utils/validate'
import { gp } from '/@vab/plugins/vab'

export const useUserStore = defineStore('user', {
  state: (): UserModuleType => ({
    username: '游客',
    avatar: './static/svg/avatar.svg',
    userInfo: {} as ASSPUserInfo,
    belongClassify: [] as string[],
  }),
  getters: {
    getUsername: (state) => state.username,
    getAvatar: (state) => state.avatar,
    getUserData: (state) => state.userInfo,
    getBelongClassify: (state) => state.belongClassify,
    isOppein: (state) => state.userInfo?.attributes.departmentType === 'oppein',
    isYXZNBM: (state) => state.belongClassify.includes('OP-YXZNBM'),
    getUserId: (state) => state.userInfo?.userId,
    getAccount: (state) => state.userInfo?.account,
  },
  actions: {
    /**
     * @description 设置用户名
     * @param {*} username
     */
    setUsername(username: string) {
      this.username = username
    },
    setUserInfo(info: UserModuleType['userInfo']) {
      this.userInfo = info
    },
    /**
     * @description 设置头像
     * @param {*} avatar
     */
    setAvatar(avatar: string) {
      this.avatar = avatar
    },
    /**
     * @description 设置token并发送提醒
     * @param {string} token 更新令牌
     * @param {string} tokenName 令牌名称
     */
    afterLogin(token: string, tokenName: string) {
      const settingsStore = useSettingsStore()
      if (token) {
        // this.setToken(token)
        const hour = new Date().getHours()
        const thisTime = hour < 8 ? '早上好' : hour <= 11 ? '上午好' : hour <= 13 ? '中午好' : hour < 18 ? '下午好' : '晚上好'
        gp.$baseNotify(`欢迎登录${settingsStore.title}`, `${thisTime}！`)
      } else {
        const err = `登录接口异常，未正确返回${tokenName}...`
        gp.$baseMessage(err, 'error', 'hey')
        throw err
      }
    },

    /**
     * @description 获取用户信息接口 这个接口非常非常重要，如果没有明确底层前逻辑禁止修改此方法，错误的修改可能造成整个框架无法正常使用
     * @returns
     */
    async getUserInfo() {
      const [userRes, belongClassifyRes] = await Promise.all([getUserInfo(), getUserBelongClassify()])
      if (!userRes) {
        return
      }
      const { fullname: username, photo: avatar, authorities: roles, userId } = userRes
      if (belongClassifyRes.status) {
        this.belongClassify = belongClassifyRes.data
      }
      /**
       * 检验返回数据是否正常，无对应参数，将使用默认用户名,头像,Roles和Permissions
       * username {String}
       * avatar {String}
       * roles {List}
       * ability {List}
       */
      if ((username && !isString(username)) || (avatar && !isString(avatar)) || (roles && !isArray(roles))) {
        const err = 'getUserInfo核心接口异常，请检查返回JSON格式是否正确'
        gp.$baseMessage(err, 'error', 'hey')
        throw err
      } else {
        const aclStore = useAclStore()
        const { emitInitTrack } = useTrack()
        emitInitTrack(userId)
        // 如不使用username用户名,可删除以下代码
        if (username) this.setUsername(username)
        console.log('::::::::::::::::::::setUserInfo', userRes)
        this.setUserInfo(userRes)
        // 如不使用avatar头像,可删除以下代码
        if (avatar) this.setAvatar(avatar)
        // 如不使用roles权限控制,可删除以下代码
        if (roles) aclStore.setRole(roles.map((item) => item.authority))

        useUcPermission('ASSP', userRes.id)
      }
    },
    /**
     * @description 退出登录
     */
    async logout() {
      logout()
      // deleteCookie(tokenName)
      await this.resetAll()
      // await location.reload()
      redirectToLogin()
    },
    /**
     * @description 重置token、roles、permission、router、tabsBar等
     */
    async resetAll() {
      const aclStore = useAclStore()
      const tabsStore = useTabsStore()
      // await removeToken()
      this.setUsername('游客')
      this.setAvatar('./static/svg/avatar.svg')
      await aclStore.setPermission([])
      await aclStore.setRole([])
      await tabsStore.delAllVisitedRoutes()
    },
  },
})

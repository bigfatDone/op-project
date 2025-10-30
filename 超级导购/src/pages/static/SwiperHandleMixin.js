import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { btnCollector, isJSON, removeURLParameter, getURLParameter, getRangArr, handlePath, judgeRole } from '@/utils/tools'
import { switchTab, toLoginPage } from '@/utils/uniapi.js'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { Confirm } from '@/utils/dialog'
import weixin from '@/libs/weixin'

export default {
  data() {
    return {}
  },
  computed: {
    ...mapGetters(['userInfo', 'workPermissionsMapList']),
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    },
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    }
  },
  methods: {
    // 判断权限以及登录状态
    async verifyStatus({ role, permission }) {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      return new Promise(async (resolve) => {
        if (!accessToken) {
          Confirm({
            content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
            confirmText: '前往登录',
            cancelText: '暂不登录',
            confirm: () => {
              toLoginPage(true)
            }
          })
          return resolve({ verify: false })
        }

        // 判断是否存在UC配置权限
        if (permission) {
          await this.getWorkUcPermissions()
          if (!this.workPermissionsMapList[permission]) {
            this.$Toast('功能正在开发中，敬请期待')
            return resolve({ verify: false })
          }
        }

        // 集团人员非营销线下的账号需要判断角色是否存在
        if (this.isGroupNotMarketingLine && role && !judgeRole(role)) {
          this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
          return resolve({ verify: false })
        }

        resolve({ verify: true })
      })
    },
    // 检测当前用户是否在某个营销线内
    checkBelongMarketClassify(belongMarketClassify) {
      // 集团非营销人员特殊标识 NO-BMC(集团非营销人员可见)
      if (this.isGroupNotMarketingLine && belongMarketClassify === 'NO-BMC') {
        return true
      }
      return this.belongMarketClassifyList.includes(belongMarketClassify)
    },

    // 显示集团资讯订阅提醒操作
    requestSubscribeMessage() {
      const templateIdList = [weixin.wxTmplIds.groupInfo]
      uni.requestSubscribeMessage({
        tmplIds: templateIdList,
        success: async (e) => {
          if (e[weixin.wxTmplIds.groupInfo] === 'accept') {
            try {
              const { status, message } = await this.$http('business/saveSubscribe', {
                customerId: this.userInfo.id,
                mainCustomerId: this.userInfo.mainUserId,
                templateIdList
              })
              if (!status) {
                this.loading = 'error'
                this.$Toast(message)
                return
              }
            } catch (error) {
              throw new Error(error)
            }
          }
        },
        complete: () => {
          this.$jumpTo({
            name: 'group-info'
          })
        }
      })
    },

    // CMS数据营销线判断处理
    cmsBelongMarketClassifyCheck(dataList) {
      return dataList.reduce((prev, next) => {
        const extendValue = isJSON(next.extendValue) ? JSON.parse(next.extendValue) : {}
        // 判断当前轮播数据是否属于当前用户营销线
        let isExistBelongMarketClassify = false
        // 配置在CMS的所属营销线 格式: A,B,C
        const market_classify_cms = extendValue?.market_classify_cms ? (extendValue?.market_classify_cms || '').split(',') : []
        // 轮播数据没有配置营销线时 默认所有人可以看到
        if (!market_classify_cms || !market_classify_cms.length) {
          isExistBelongMarketClassify = true
        } else {
          isExistBelongMarketClassify = market_classify_cms.reduce((prev1, next1) => {
            // 未登录特殊标识 NO-LOGIN(未登录人员可见)
            if (!this.$storage.getItem(ACCESS_TOKEN) && ['not-login', 'NO-LOGIN'].includes(next1)) {
              prev1 = true
            }
            // 判断配置的营销线是否在当前用户营销线下
            if (this.checkBelongMarketClassify(next1)) {
              prev1 = true
            }
            return prev1
          }, false)
        }
        isExistBelongMarketClassify && prev.push({ ...next, imagePath: handlePath(next.picture || next.coverImage, '1024') })
        return prev
      }, [])
    },

    // 轮播模块公共过滤逻辑
    carouselCommonFilter(bannerData, bannerLength) {
      const bannerList = this.cmsBelongMarketClassifyCheck(bannerData)
      if (!bannerLength) {
        return bannerList
      }
      const bannerFixedMap = bannerList.reduce(
        (prev, next) => {
          const extendValue = isJSON(next.extendValue) ? JSON.parse(next.extendValue) : {}
          if (extendValue.fixed === '1') {
            prev.fixed.push(next)
          } else {
            prev.noFixed.push(next)
          }
          return prev
        },
        { fixed: [], noFixed: [] }
      )
      let _bannerList = []
      const fixedLength = bannerFixedMap.fixed.length
      if (fixedLength > 5) {
        _bannerList = getRangArr(bannerFixedMap.fixed, 5)
      } else if (fixedLength < 5) {
        _bannerList = [...bannerFixedMap.fixed, ...getRangArr(bannerFixedMap.noFixed, bannerLength - fixedLength)]
      } else {
        _bannerList = bannerFixedMap.fixed
      }
      return _bannerList
    },
    // 轮播模块公共跳转处理 兼容多种格式
    carouselCommonJump({ data, biType }) {
      if (!data) {
        return
      }
      const extendValue = isJSON(data.extendValue) ? JSON.parse(data.extendValue) : {}
      const _toMpRoute = data.wechatUrl || extendValue?.toMpRoute
      const _jumpHref = extendValue?.jumpHref

      const _otherMpAppid = extendValue?.other_mp_appid
      const _otherMpPage = extendValue?.other_mp_page
      const _otherMpType = extendValue?.other_mp_type

      // 其他小程序跳转
      if (_otherMpAppid && _otherMpPage) {
        const otherMpPage = `${_otherMpPage}?mtdsUserId=${this.userInfo.id}&opSourceCode=${env.subAppCode}`
        const openMiniProgramOptions = {
          appId: _otherMpAppid,
          path: otherMpPage,
          envVersion: env.envVersion,
          extraData: {},
          success: () => {},
          fail: (error) => {
            console.error(`${_otherMpType} error`, error)
            this.$Toast('小程序打开失败')
          }
        }
        if (_otherMpType === 'openEmbeddedMiniProgram') {
          uni.openEmbeddedMiniProgram(openMiniProgramOptions)
        } else {
          uni.navigateToMiniProgram(openMiniProgramOptions)
        }
        return
      }
      // 判断小程序跳转路径是否存在
      if (_toMpRoute) {
        const mpUrlQuery = getURLParameter(_toMpRoute)
        extendValue.toMpRoute = removeURLParameter(_toMpRoute)
        const tatBar = ['/pages/home/index', '/pages/findpage/index', '/pages/my/index']
        // 判断是否tabBar
        // SALE-TOOL-GROUP-CPZQ
        if (tatBar.includes(_toMpRoute)) {
          // const role = _toMpRoute === '/pages/good-things/index' ? 'SALE-TOOL-GROUP-CPZQ' : ''
          this.handleJumpTo(
            { routeName: extendValue.toMpRoute, title: data.title || '超级导购工具', role: '' },
            biType,
            mpUrlQuery,
            'switchTab'
          )
          return
        }
        // 判断是否集团资讯，需要授权通知
        if (extendValue.toMpRoute === '/pages-business/group-info/index') {
          this.requestSubscribeMessage()
          return
        }
        this.handleJumpTo({ routePath: extendValue.toMpRoute, title: data.title || '超级导购工具' }, biType, mpUrlQuery)
        return
      }

      // 跳转到H5公共嵌入页面
      if (_jumpHref) {
        this.handleJumpTo(
          {
            isH5: true,
            routeName: _jumpHref,
            showHead: true,
            title: data.title || '超级导购工具',
            opCollectId: 'sale-tool-page-h5-home-carouse'
          },
          'homeCarouse'
        )
      }
    },
    // 跳转
    async handleJumpTo(item, biType, params, jumpToType) {
      const { verify } = await this.verifyStatus({ permission: item?.permission, role: item?.role })
      if (!verify) {
        return
      }

      if (!item.routeName && !item.routePath) {
        console.error('handleJumpTo', '路由不存在')
        return
      }

      // 点击事件埋点
      await btnCollector(`sale-tool-home-${biType}`)

      // switchTab跳转
      if (jumpToType === 'switchTab') {
        switchTab(item.routeName)
        return
      }

      // H5嵌入跳转
      if (item.isH5) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.routeName}`),
            title: item.title,
            opCollectId: item?.opCollectId || ''
          }
        })
        return
      }

      // 根据路由path跳转
      if (item.routePath) {
        this.$jumpTo({ url: item.routePath, params, type: jumpToType })
        return
      }

      // 根据路由name跳转
      this.$jumpTo({ name: item.routeName, params, type: jumpToType })
    },
    saveActivityBanner(bannerData) {
      const activity = bannerData.find((item) => {
        const extendValue = isJSON(item.extendValue) ? JSON.parse(item.extendValue) : {}
        return extendValue.toMpRoute === '/pages-case/local-case/activity-case/common'
      })

      if (activity) {
        uni.setStorageSync('activityBanner', activity.picture)
      } else {
        uni.removeStorageSync('activityBanner')
      }
    },
    getActivityBanner() {
      return uni.getStorageSync('activityBanner')
    }
  }
}

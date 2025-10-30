import { mapGetters } from 'vuex'
import { objectToQuery } from '@/utils/tools'

export default {
  data() {
    return {
      typeList: [
        {
          name: '全部客户',
          value: 3
        },
        {
          name: '商场客户',
          value: 2
        },
        {
          name: '本店客户',
          value: 1
        },
        {
          name: '我的客户',
          value: 0
        }
      ],
      permissions: {
        SUPER_MANAGER: {
          // 超管
          signUpList: {
            // 报名客户列表
            4: ['全部客户', '我的客户'], // 本地活动
            5: ['全部客户', '我的客户'], // 本地联盟
            2: ['全部客户', '我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          onlineBringOrderList: {
            // 线上带单列表
            4: ['全部客户', '我的客户'], // 本地活动
            5: ['全部客户', '我的客户'], // 本地联盟
            2: ['全部客户', '我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          newCustomerList: {
            // 新客报备列表
            4: ['全部客户', '我的客户'], // 本地活动
            5: ['全部客户', '我的客户'], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          }
        },
        DATA_MANAGER: {
          // 数管
          signUpList: {
            // 报名客户列表
            4: [], // 本地活动
            5: [], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          onlineBringOrderList: {
            // 线上带单列表
            4: [], // 本地活动
            5: [], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          newCustomerList: {
            // 新客报备列表
            4: [], // 本地活动
            5: [], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          }
        },
        ORG_MANAGER: {
          // 经管
          signUpList: {
            // 报名客户列表
            4: ['商场客户', '我的客户'], // 本地活动
            5: ['商场客户', '我的客户'], // 本地联盟
            2: ['商场客户', '我的客户'], // 区域活动
            0: ['商场客户', '我的客户'] // 全国活动
          },
          onlineBringOrderList: {
            // 线上带单列表
            4: ['商场客户', '我的客户'], // 本地活动
            5: ['商场客户', '我的客户'], // 本地联盟
            2: ['商场客户', '我的客户'], // 区域活动
            0: ['商场客户', '我的客户'] // 全国活动
          },
          newCustomerList: {
            // 新客报备列表
            4: ['商场客户', '我的客户'], // 本地活动
            5: ['商场客户', '我的客户'], // 本地联盟
            2: ['商场客户', '我的客户'], // 区域活动
            0: ['商场客户', '我的客户'] // 全国活动
          }
        },
        DIANZHANG: {
          // 店长
          signUpList: {
            // 报名客户列表
            4: ['本店客户', '我的客户'], // 本地活动
            5: ['本店客户', '我的客户'], // 本地联盟
            2: ['本店客户', '我的客户'], // 区域活动
            0: ['本店客户', '我的客户'] // 全国活动
          },
          onlineBringOrderList: {
            // 线上带单列表
            4: ['本店客户', '我的客户'], // 本地活动
            5: ['本店客户', '我的客户'], // 本地联盟
            2: ['本店客户', '我的客户'], // 区域活动
            0: ['本店客户', '我的客户'] // 全国活动
          },
          newCustomerList: {
            // 新客报备列表
            4: ['本店客户', '我的客户'], // 本地活动
            5: ['本店客户', '我的客户'], // 本地联盟
            2: ['本店客户', '我的客户'], // 区域活动
            0: ['本店客户', '我的客户'] // 全国活动
          }
        },
        DAOGOU: {
          // 导购
          signUpList: {
            // 报名客户列表
            4: ['我的客户'], // 本地活动
            5: ['我的客户'], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          onlineBringOrderList: {
            // 线上带单列表
            4: ['我的客户'], // 本地活动
            5: ['我的客户'], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          },
          newCustomerList: {
            // 新客报备列表
            4: ['我的客户'], // 本地活动
            5: ['我的客户'], // 本地联盟
            2: ['我的客户'], // 区域活动
            0: ['我的客户'] // 全国活动
          }
        }
      },
      actionsObject: {
        watchLive: null,
        liveAppointment: null,
        report: null,
        spike: null,
        snapUp: null,
        payment: null,
        businessTypeActivityCard: null,
        coupon: null,
        collectLike: null,
        groupPurchase: null,
        lottery: null
      },
      actionList: [
        {
          actionTitle: '进行中行为',
          list: [
            {
              name: '秒杀中',
              field: 'spike',
              value: 2
            },
            {
              name: '集赞中',
              field: 'collectLike',
              value: 2
            },
            {
              name: '拼团中',
              field: 'groupPurchase',
              value: 2
            }
          ]
        },
        {
          actionTitle: '已完成行为',
          list: [
            {
              name: '已秒杀',
              field: 'spike',
              value: 1
            },
            {
              name: '已抢购',
              field: 'snapUp',
              value: 1
            },
            {
              name: '已购卡',
              field: 'businessTypeActivityCard',
              value: 1
            },
            {
              name: '已下订',
              field: 'payment',
              value: 1
            },
            {
              name: '已预约直播',
              field: 'liveAppointment',
              value: 1
            },
            {
              name: '已进直播间',
              field: 'watchLive',
              value: 1
            },
            {
              name: '已报备',
              field: 'report',
              value: 1
            },
            {
              name: '已抽奖',
              field: 'lottery',
              value: 1
            },
            {
              name: '已成团',
              field: 'groupPurchase',
              value: 1
            },
            {
              name: '已领券',
              field: 'coupon',
              value: 1
            }
          ]
        },
        {
          actionTitle: '未完成行为',
          list: [
            {
              name: '未秒杀',
              field: 'spike',
              value: 0
            },
            {
              name: '未抢购',
              field: 'snapUp',
              value: 0
            },
            {
              name: '未购卡',
              field: 'businessTypeActivityCard',
              value: 0
            },
            {
              name: '未下订',
              field: 'payment',
              value: 0
            },
            {
              name: '未预约直播',
              field: 'liveAppointment',
              value: 0
            },
            {
              name: '未进直播间',
              field: 'watchLive',
              value: 0
            },
            {
              name: '未报备',
              field: 'report',
              value: 0
            },
            {
              name: '未抽奖',
              field: 'lottery',
              value: 0
            },
            {
              name: '未拼团',
              field: 'groupPurchase',
              value: 0
            },
            {
              name: '未领券',
              field: 'coupon',
              value: 0
            }
          ]
        }
      ]
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  methods: {
    refreshStatistics() {
      const field = this.tabList[this.currentTab].field
      this.statistics[field] = this.total
    },
    getActionTagList(data) {
      data = data.map((item) => {
        let brandList = item.businessUserAchievementUserBrandCategoryTagInfoVOList
        brandList = brandList.map((brand) => {
          const tags = brand.businessUserAchievementUserBrandCategoryTagVO
          const [tagNames, commonTagNames] = this.getTagNames(tags)
          brand.tagNames = tagNames
          item.commonTagNames = commonTagNames
          return brand
        })
        return item
      })
      console.log(data, 'getActionTagList')
    },
    getTagNames(tags) {
      const tagNames = [],
        actionList = [],
        commonTagNames = [],
        commonFields = ['watchLive', 'liveAppointment', 'report']
      this.actionList.forEach((item) => {
        actionList.push(...item.list)
      })
      for (const key in tags) {
        const find = actionList.find((item) => item.field === key && item.value === tags[key] && tags[key])
        if (!find) {
          continue
        }
        if (commonFields.includes(find.field)) {
          commonTagNames.push(find.name)
        } else {
          tagNames.push(find.name)
        }
      }

      return [tagNames, commonTagNames]
    },
    initTypeListByPermission(pageName) {
      if (!this.permissions[this.activityUser.dataAuthorityRole]) {
        return
      }
      const btnList = this.permissions[this.activityUser.dataAuthorityRole][pageName][this.activityInfo.type]
      const typeList = []
      btnList.forEach((item) => {
        const find = this.typeList.find((type) => type.name === item)
        if (find) {
          typeList.push(find)
        }
      })
      this.typeList = typeList
      console.log(typeList, 'typeList')
    },
    initActionList() {
      // 根据活动玩法，过滤筛选项
      this.actionList.forEach((item) => {
        item.list.forEach((child) => {
          this.$set(child, 'show', false)
          // 秒杀
          if (child.field === 'spike' && this.activityWay.includes('HELP_SECKILL')) {
            child.show = true
          }
          // 集赞
          if (child.field === 'collectLike' && this.activityWay.includes('COLLECT_LIKE')) {
            child.show = true
          }
          // 拼团
          if (child.field === 'groupPurchase' && this.activityWay.includes('GROUSE_PURCHASE')) {
            child.show = true
          }
          // 限时抢购
          if (child.field === 'snapUp' && this.activityWay.includes('SECKILL_PRODUCT')) {
            child.show = true
          }
          // 购卡
          if (child.field === 'businessTypeActivityCard' && this.activityWay.includes('SELL_CARD')) {
            child.show = true
          }
          // 直播
          if (['payment', 'liveAppointment', 'watchLive'].includes(child.field) && this.activityWay.includes('LIVE')) {
            child.show = true
          }
          // 新客报备
          if (child.field === 'report' && this.activityWay.includes('CUSTOMER_REPORT')) {
            child.show = true
          }
          // 抽奖
          if (child.field === 'lottery' && this.activityWay.includes('LOTTERY')) {
            child.show = true
          }

          // 优惠券
          if (child.field === 'coupon' && this.activityWay.includes('COUPON')) {
            child.show = true
          }
        })
        this.$set(item, 'show', true)
        if (!item.list.find((child) => child.show)) {
          item.show = false
        }
      })
    },
    customBack() {
      const isFirstPage = getCurrentPages().length === 1
      if (isFirstPage) {
        uni.navigateTo({
          url: `/pages-activity/admin/index/index?${objectToQuery(this.query)}`
        })
      } else {
        uni.navigateBack()
      }
    }
  }
}

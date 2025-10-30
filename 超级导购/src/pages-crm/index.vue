<template>
  <view class="customer__container">
    <view class="head-container">
      <view class="head-bg" :style="{ backgroundImage: 'url(' + bgImg + ')' }">
        <view class="customer-tabs op-p-l-20">
          <view class="op-flex op-flex-y-center">
            <sl-u-tabs
              :list="tabsList"
              :navStyle="{ padding: '0 6px', height: '44px' }"
              :itemStyle="{ padding: '0 6px', height: '44px' }"
              :inactiveStyle="{ fontSize: '27rpx', fontWeight: 500, color: '#333333' }"
              :activeStyle="{ fontSize: '28rpx', fontWeight: 500, color: '#4378FF', transform: 'scale(1.3)' }"
              lineColor="#4378FF"
              :current="currentTabIndex"
              @click="handleClickTabs"
            ></sl-u-tabs>
            <view style="font-size: 27rpx; font-weight: 500; color: #333333" @click="jumpToReportPage" v-if="serviceReportPermission">
              业务报备
            </view>
          </view>
        </view>
      </view>
    </view>
    <view v-show="currentTabIndex === 0">
      <ServiceNo
        ref="list0"
        :currentParams="params"
        :scrollTop="scrollTop"
        tabType="serviceNo"
        @selectState="selectStateFun"
        @changeScroll="changeScrollStatus"
        @newCustomerCount="getServiceNoBadge"
      ></ServiceNo>
    </view>
    <view v-show="currentTabIndex === 1">
      <Potential
        ref="list1"
        :currentParams="params"
        :scrollTop="scrollTop"
        @changeScroll="changeScrollStatus"
        @newCustomerCount="getPotentialBadge"
      ></Potential>
    </view>
    <view v-show="currentTabIndex === 2">
      <ServiceNo
        ref="list2"
        :currentParams="params"
        :scrollTop="scrollTop"
        tabType="eCommerce"
        @selectState="selectStateFun"
        @changeScroll="changeScrollStatus"
        @newCustomerCount="getServiceNoBadge"
      ></ServiceNo>
    </view>

    <view
      class="create-btn"
      @click="addService"
      v-if="selectState !== 'lost' && selectState !== 'disabled' && selectState !== 'assignedCustomer'"
    >
      <view class="op-flex-x-center">
        <u-image width="140rpx" height="140rpx" mode="heightFix" :lazyLoad="true" :src="createBtn"></u-image>
      </view>
      <view class="create-btn-text">客户建档</view>
    </view>

    <!-- 直播悬浮模块 -->
    <LiveBroadcastModule ref="liveBroadcastModuleRef"></LiveBroadcastModule>
    <u-safe-bottom></u-safe-bottom>
    <sl-b-charging-mask></sl-b-charging-mask>
    <sl-tabbar type="customer"></sl-tabbar>
  </view>
</template>

<script>
import { EventBus } from '@/utils/eventBus'
import { mapGetters, mapActions } from 'vuex'

import ServiceNo from './serviceNo.vue'
import Potential from './potential.vue'
import LiveBroadcastModule from '@/pages/home/components/live-broadcast-module'

import env from '@/utils/env'
export default {
  components: { ServiceNo, Potential, LiveBroadcastModule },
  data() {
    return {
      createBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/new-create-btn.png`,
      scrollTop: 0,
      mySwiperTop: 0,
      currentTabIndex: 0,
      tabsList: [
        {
          name: '客户',
          tabType: 'customer',
          componentName: 'ServiceNo',
          isLoad: false,
          badge: {
            value: 0,
            absolute: true,
            offset: [0, -5],
            bgColor: 'red'
          }
        },
        {
          name: '潜客',
          tabType: 'potential',
          componentName: 'Potential',
          isLoad: false,
          badge: {
            value: 0,
            absolute: true,
            offset: [0, -5],
            bgColor: 'red'
          }
        },
        {
          name: '电商客户',
          tabType: 'zbdsCustomer',
          componentName: 'ServiceNo',
          isLoad: false,
          badge: {
            value: 0,
            absolute: true,
            offset: [0, -5],
            bgColor: 'red'
          }
        }
      ],
      params: {},
      addCustomerPermission: true,
      selectState: '',
      disabledScroll: false,
      userIntegral: {
        referral: false,
        score: 0
      },
      serviceReportPermission: false,
      bgImg: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/nav-top-bg.jpg`
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          // isLogined在登录页面获取到用户信息后立即改变了，立即触发了这个地方
          // 但store中的token还未存（改变），导致获取不到token，所以延迟200ms
          setTimeout(() => {
            this.getAddCustomerPermission()
          }, 200)
        }
      }
    },
    disabledScroll: {
      immediate: true,
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    ...mapActions(['userInfoInit', 'getListMenuByAccount', 'checkUserMenuToPost']),
    //失单
    selectStateFun(type) {
      this.selectState = type
    },
    // 切换tabs
    handleClickTabs(e) {
      this.scrollTop = 0
      this.currentTabIndex = e.index
      const params = {}
      if (this.currentTabIndex === 0) {
        params.customerIdList = []
      } else if (this.currentTabIndex === 1) {
        params.idList = []
      }
      this.initStart(params)
      this.$nextTick(function () {
        uni.$emit('sticky-init')
      })
    },
    async getAddCustomerPermission() {
      await this.checkUserMenuToPost({
        permission: ['app/serviceNo_create']
      })
      this.addCustomerPermission = this.userMenuPermission['app/serviceNo_create']
    },
    jumpToReportPage(queryParams) {
      this.$jumpTo({ name: 'report', queryParams })
    },
    // 初始化当前激活面板
    async initStart(queryParams) {
      this.$refs['list' + this.currentTabIndex].initStart(queryParams)

      this.isLogined && this.getAddCustomerPermission()
      // 获取积分相关
      this.getReferralExists()
      this.getCustomercenter()
      uni.removeStorageSync('zbdsQuery')
      uni.removeStorageSync('zjptQuery')
    },
    async getReferralExists() {
      const { status, data } = await this.$http('user/getReferralExists', {
        advocateId: this?.userInfo?.id
      })
      if (!status) {
        return
      }
      this.userIntegral.referral = data
    },
    async getCustomercenter() {
      const { status, data } = await this.$http('user/getCustomercenter', {
        phone: this?.userInfo?.mobile
      })
      if (!status) {
        return
      }
      if (data) {
        this.params.userId = data.id
        await this.getUserScope()
      }
    },
    async getUserScope() {
      const { status, data } = await this.$http('user/getIntegralUserPoints', {
        pointsCategory: 'LUCKY_BEANS',
        userBizType: 'CUSTOMER',
        userBizId: this.params.userId
      })
      if (!status) {
        return
      }
      this.userIntegral.score = data.score
    },
    // 获取客户、电商客户角标
    async getServiceNoBadge(params, index) {
      if (!params?.scope) {
        return
      }
      try {
        params.newCustomer = true
        const { status, data } = await this.$http('customer/getNewCustomerCount', params)
        if (!status) {
          return
        }
        this.tabsList[index].badge.value = data
      } catch (error) {
        console.error(error)
      }
    },
    // 获取潜客角标
    async getPotentialBadge(params) {
      if (!params?.scope) {
        return
      }
      try {
        params.newCustomer = true
        const { status, data } = await this.$http('customer/getNewPotentialCustomerCount', params)
        if (!status) {
          return
        }
        this.tabsList[1].badge.value = data
      } catch (error) {
        console.error(error)
      }
    },
    addService() {
      if (!this.addCustomerPermission) {
        this.$Toast('当前账号无建档权限，请联系商场管理员开通权限')
        return
      }
      if (!this.userInfo || !this.userInfo.shopId) {
        this.$Toast('当前登录账号不在门店内，不允许建档。')
        return
      }
      this.$jumpTo({
        name: 'add-customer'
      })
    },
    async switchAccount(accountId) {
      const userInfo = this.userInfo || this.$storage.getItem('USERINFO')
      if (userInfo && accountId && accountId !== userInfo.id) {
        try {
          const { status, message } = await this.$http('common/switchPosition', { id: accountId }, { loading: '正在切换账号...' })
          if (!status) {
            this.$Toast(message || '账号切换失败')
            return
          }
          this.$storage.removeItem('checkShowTipTime')
          this.userInfoInit({ isLogin: false, isReload: true })
        } catch (error) {
          console.error('getDetail', error)
        }
      }
    },
    changeScrollStatus(status) {
      this.disabledScroll = status
    },
    // 获取UC业务员报备权限 - UC - 权限管理 - MTDS系统 - MTDS2系统主框架
    async getServiceReportUcPermission() {
      const serviceReportPermission = await this.getListMenuByAccount({
        menuPermission: 'report_self',
        treeFlag: true,
        filterRangeFlag: true
      })
      const children = serviceReportPermission[0]?.children || []
      this.serviceReportPermission = children && children.length
    }
  },
  async onLoad(query) {
    const zbdsQuery = uni.getStorageSync('zbdsQuery') || ''
    const currentTabIndex = query?.currentTabIndex || zbdsQuery?.currentTabIndex || ''
    if (currentTabIndex) {
      this.currentTabIndex = parseInt(currentTabIndex)
    }
    if (query?.orderBy) {
      this.params.orderBy = query?.orderBy
    }

    const params = {
      ...query
    }
    if (query?.beginCreateDt) {
      params.beginCreateDt = Number(query.beginCreateDt)
    }
    if (query?.endCreateDt) {
      params.endCreateDt = Number(query.endCreateDt)
    }
    if (query?.accountId) {
      await this.switchAccount(query.accountId)
    }
    if (query?.paichi) {
      params.workflowNodeStatusList = ['n_xuqiuqueren']
      params.excludeCustomerStatusList = ['cs_lost']
    }
    if (zbdsQuery?.idList) {
      params[this.currentTabIndex === 1 ? 'idList' : 'customerIdList'] = zbdsQuery.idList.split(',')
    }
    // 中介平台（待办事项 - 报备客户）
    const zjptQuery = uni.getStorageSync('zjptQuery') || ''
    params.customerId = zjptQuery?.customerId || ''

    // 页面直接进入客户模块 如果token失效 会在续签之后刷新onLoad 所以这里强制isLoad为false
    this.tabsList[0].isLoad = false
    this.tabsList[1].isLoad = false
    this.initStart(params)
    ;[0, 1, 2].forEach((item) => {
      this.$refs[`list${item}`].initStart(params)
    })
    this.getServiceReportUcPermission()

    uni.$on('refreshCustomer', (params) => {
      this.currentTabIndex = params.tabIndex
      this.tabsList[this.currentTabIndex].isLoad = false
      this.$refs['list' + this.currentTabIndex].initStart(params?.params)
    })
  },
  onShow() {
    const zbdsQuery = uni.getStorageSync('zbdsQuery') || ''
    const currentTabIndex = zbdsQuery?.currentTabIndex || this.currentTabIndex
    if (currentTabIndex) {
      this.currentTabIndex = parseInt(currentTabIndex)
    }
    if (zbdsQuery?.idList) {
      const params = {}
      params[this.currentTabIndex === 1 ? 'idList' : 'customerIdList'] = zbdsQuery.idList.split(',')
      this.initStart(params)
    } else if (this.currentTabIndex === 1 && zbdsQuery.isUpdate) {
      this.initStart()
    }
    uni.hideTabBar({ animation: false })
    this.tabsList[this.currentTabIndex].isLoad = false
  },
  onPageScroll() {
    uni.$u.throttle(() => {
      // 关闭当前所有激活的选择项
      EventBus.$emit('DROP_DOWN_SELECT_TOGGLE')
    }, 10)
  },
  onUnLoad() {
    uni.$off('refreshCustomer')
  }
}
</script>

<style lang="scss" scoped>
.customer__container {
  height: 100vh;
  box-sizing: border-box;
  overflow: hidden;
  .head {
    &-container {
      position: relative;
    }
    &-back {
      position: absolute;
      left: 0;
      right: 0;
      height: 44px;
      padding: 0 10rpx;
      box-sizing: border-box;
      z-index: 1;
    }
    &-bg {
      // background: linear-gradient(315deg, #5887ff 0%, #275de9 100%);
      // background-image: url('./nav-bg.png');
      background-size: cover;
      background-repeat: no-repeat;
    }
  }
  .customer-tabs {
    padding-top: 88rpx;
    height: 124rpx;
    &-item {
      font-size: 28rpx;
      font-weight: 500;
      color: #fff;
      line-height: 40rpx;
      position: relative;

      &.active {
        transform: scale(1.3);
        &::after {
          content: '';
          position: absolute;
          bottom: -20rpx;
          left: 50%;
          transform: translateX(-50%);
          width: 30rpx;
          height: 7rpx;
          background-color: #fff;
          border-radius: 999rpx;
        }
      }
    }
  }
  .create-btn {
    position: fixed;
    width: 120rpx;
    bottom: 200rpx;
    right: 15rpx;
    z-index: 3;
    .create-btn-text {
      width: 120rpx;
      height: 34rox;
      line-height: 34rpx;
      border-radius: 999rpx;
      font-size: 24rpx;
      font-weight: 600;
      color: #fff;
      position: absolute;
      bottom: -10rpx;
      left: 0;
      background-color: #70beff;
      text-align: center;
    }
  }
}
</style>

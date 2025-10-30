<template>
  <div>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="customer-info-panel">
      <div class="customer-info-bg"></div>
      <!-- 信息卡 -->
      <InfoCard class="info-card-panel" :serviceId="query.serviceId" />
      <!-- 项目信息卡 -->
      <ProjectCard
        v-if="query && query.zhHomeCustomerCOCustomerId"
        :zhHomeCustomerCOCustomerId="query.zhHomeCustomerCOCustomerId"
        :serviceId="query.serviceId"
      />
      <u-action-sheet
        :actions="showTabs"
        :show="actionSheetShow"
        :closeOnClickOverlay="true"
        :closeOnClickAction="true"
        :safeAreaInsetBottom="true"
        cancelText="取消"
        @close="actionSheetShow = false"
        @select="actionSheetSelect"
      ></u-action-sheet>
      <div class="components-panel op-bg-fff op-m-x-lg op-m-b-lg">
        <!-- tabs -->
        <div class="my-tabs op-p-x-sm">
          <u-tabs
            :current="tabsCurrent"
            :list="showTabs"
            @click="tabsClick"
            duration="0"
            lineColor="transparent"
            :itemStyle="{
              'font-size': '60rpx',
              padding: '0 20rpx',
              'font-weight': 600,
              height: '91rpx'
            }"
            :activeStyle="{ color: '#4378FF' }"
            :inactiveStyle="{ color: '#666666' }"
          >
            <view slot="right" class="op-p-sm" @tap="actionSheetShow = true">
              <u-icon name="list" size="21" bold></u-icon>
            </view>
          </u-tabs>
        </div>

        <swiper
          ref="mySwiper"
          :style="{ height: swiperHeight }"
          :current="swiperCurrent"
          @animationfinish="animationfinish"
          @transition="swiperTransition"
        >
          <swiper-item class="swiper-item" v-for="item in showTabs" :key="item.key">
            <u-loadmore v-if="!item.isLoad" status="loading" loading-text="努力加载中" bgColor="transparent" />

            <!-- 互动雷达 -->
            <InteractTrail v-else-if="item.key === 'InteractTrail'" ref="InteractTrail" />

            <!-- 基本信息 -->
            <BaseInfo v-else-if="item.key === 'BaseInfo'" ref="BaseInfo" />

            <!-- 服务流程 -->
            <ServiceProgress v-else-if="item.key === 'ServiceProgress'" ref="ServiceProgress" />

            <!-- 送货安装 -->
            <DeliverInstall v-else-if="item.key === 'DeliverInstall'" ref="DeliverInstall" />

            <!-- 进度查询 （新增模块：查询按品类服务单列表，点击服务单进入订单查询页面的详情。） -->
            <OrderQuery v-else-if="item.key === 'OrderQuery'" ref="OrderQuery" />

            <!-- 方案报价 （方案报价tab页面：删除原内容，将已关联当前客户的设计方案及报价方案显示在tab页面中，导购工具小程序中，可对方案进行操作，APP中无操作按钮，点击跳转小程序进入设计方案详情页） -->
            <Programme v-else-if="item.key === 'Programme'" ref="Programme" />

            <!-- 财务记录 -->
            <FinancialRecords v-else-if="item.key === 'FinancialRecords'" ref="FinancialRecords" />

            <!-- 跟进记录 -->
            <FollowupRecords v-else-if="item.key === 'FollowupRecords'" ref="FollowupRecords" />

            <!-- 线上订单 -->
            <OnlineOrder v-else-if="item.key === 'OnlineOrder'" ref="OnlineOrder" />
          </swiper-item>
        </swiper>
      </div>
    </div>
    <!-- 底部按钮及占位 -->
    <div :style="{ height: bottomBtnPlaceholderHeight }"></div>
    <div class="bottom-btn-panel op-bg-fff op-flex op-flex-between op-p-lg bottom-btn-safe-padding-bottom">
      <div
        class="btn op-flex-1"
        :class="[item.disabled && 'disabled']"
        v-for="item in footBtnList"
        :key="item.name"
        @click="handleOperation(item)"
      >
        {{ item.name }}
      </div>
      <!-- <div class="btn op-flex-1" @click="showOtherActionList = true">更多</div> -->
    </div>
    <sl-modal ref="modal"></sl-modal>
    <u-action-sheet
      :actions="otherActionList"
      :show="showOtherActionList"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @select="handleOperation"
      cancelText="取消"
      @close="showOtherActionList = false"
    ></u-action-sheet>
    <!--  添加跟踪动态表单  -->
    <FollowupFormPopup ref="followupFormPopup" />
  </div>
</template>
<script>
import { btnCollector } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import { isArray, objectToQuery, asyncdDelay } from '@/utils/tools'
import Customer from '@/store/crm/Customer.class.js'

import InfoCard from './components/InfoCard.vue'
import ProjectCard from './components/ProjectCard.vue'
import InteractTrail from './components/InteractTrail.vue'
import BaseInfo from './components/BaseInfo.vue'
import serviceProgress from './components/serviceProgress.vue'
import DeliverInstall from './components/DeliverInstall.vue'
import OrderQuery from './components/OrderQuery.vue'
import Programme from './components/Programme.vue'
import FinancialRecords from './components/FinancialRecords.vue'
import FollowupRecords from './components/FollowupRecords.vue'
import OnlineOrder from './components/OnlineOrder.vue'

import env from '@/utils/env'
import FollowupFormPopup from './components/followup/FollowupFormPopup.vue'

// 信息卡需要加载的内容
const InfoCardBusiness = ['serviceNoInfo', 'serviceOrderList', 'labelList', 'labelListWxcp', 'hasNoDesignerOrder']

export default {
  components: {
    FollowupFormPopup,
    InfoCard,
    ProjectCard,
    InteractTrail,
    BaseInfo,
    serviceProgress,
    DeliverInstall,
    OrderQuery,
    Programme,
    FinancialRecords,
    FollowupRecords,
    OnlineOrder
  },
  data() {
    return {
      query: null,
      customer: null,
      tabsCurrent: 0,
      tabsAction: '',
      swiperCurrent: 0,
      swiperHeight: '500px',
      bottomBtnPlaceholderHeight: '0px',
      actionSheetShow: false,
      tabs: {
        InteractTrail: { name: '互动雷达', isLoad: false, sort: 0 },
        BaseInfo: { name: '基本信息', isLoad: false, sort: 1, business: ['houseInfo', 'serviceOrderSalesmanInfo', 'onlineServiceOrder'] },
        ServiceProgress: { name: '服务流程', isLoad: false, sort: 2, business: ['serviceOrderList', 'applyList'] },
        DeliverInstall: { name: '送货安装', isLoad: false, sort: 3, business: ['serviceOrderList'] },
        OrderQuery: { name: '进度查询', isLoad: false, sort: 4, business: ['serviceOrderList'] },
        Programme: { name: '方案报价', isLoad: false, sort: 5 },
        FinancialRecords: { name: '财务记录', isLoad: false, sort: 6 },
        FollowupRecords: { name: '跟进记录', isLoad: false, sort: 7 },
        OnlineOrder: { name: '线上订单', isLoad: false, sort: 8 }
      },
      showOtherActionList: false,
      footBtnList: [
        {
          name: '跟进',
          type: 'app/serviceNo_btn',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addFollow`,
          disabled: true,
          opCollectId: 'app_serviceNo_addFollow'
        },
        {
          name: '派尺',
          type: 'app/serviceNo_fenpei',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/assignDesigner`,
          disabled: true,
          opCollectId: 'app_serviceNo_fenpei'
        },
        {
          name: '收款',
          type: '/service/financial',
          page: `${env.aiUrl}/finance/#/pages/finance/refund`,
          disabled: true,
          opCollectId: 'app_serviceNo_shoutuikuan'
        }
      ],
      otherActionList: [
        {
          name: '编辑',
          type: 'app/serviceNo_edit',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addServiceNo`,
          disabled: true,
          opCollectId: 'app_serviceNo_edit'
        },
        {
          name: '打标签',
          type: 'service/set_label',
          page: `${env.aiUrl}/serviceNo/#/pages/public/setLabel`,
          disabled: true,
          opCollectId: 'app_service_set_label'
        },
        {
          name: '变更潜客关系', // todo
          type: 'app/serviceNo_edit',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/unbindPotential`,
          disabled: true,
          opCollectId: 'app_serviceNo_unbindPotential'
        },
        {
          name: '申请',
          type: 'app/serviceNo_addApply',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addApply`,
          disabled: true,
          opCollectId: 'app_serviceNo_addApply'
        },
        {
          name: '填写发票',
          type: 'app_cross_mall_invoice',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/invoiceInfo`,
          disabled: true,
          operationType: 'ADD',
          opCollectId: 'app_cross_mall_invoice'
        },
        {
          name: '跨商场带单',
          type: 'app_cross_mall_daidan',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/crossMarket`,
          disabled: true,
          opCollectId: 'app_cross_mall_daidan'
        },
        {
          name: '同商场带单',
          type: 'app/serviceNo_daidan',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/sameMall`,
          disabled: true,
          opCollectId: 'app_same_mall_daidan'
        },
        {
          name: '一键建群',
          type: 'serviceNoCustomer_creatGroup',
          disabled: true,
          opCollectId: 'app_serviceNo_creatGroup'
        }
      ],
      currentOrgClassify: [],
      cachedFollowupRow: null,
      hasInWhitelist: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref', 'customerInfo']),
    showTabs() {
      return Object.keys(this.tabs)
        .map((key) => ({ ...this.tabs[key], key }))
        .sort((a, b) => a.sort - b.sort)
    },
    serviceNoInfo() {
      return this.customerInfo && this.customerInfo.serviceNoInfo
    },
    serviceOrderList() {
      return this.customerInfo && this.customerInfo.serviceOrderList
    },
    // 直营事业线才显示送货安装
    showDeliverInstall() {
      const filter = ['OP-GF1', 'OP-OBL-GF1', 'OP-DG0']
      return this.currentOrgClassify.some((item) => filter.includes(item))
    }
  },
  watch: {
    hasInWhitelist: {
      handler(val) {
        this.footBtnList.map((btn, index) => {
          if (index === 0) {
            btn.name = val ? '添加跟进' : '跟进'
          }
          return btn
        })
      },
      deep: true,
      immediate: true
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost', 'getListMenuByAccount']),
    async checkWhitelist() {
      // 根据白色单提供入口，添加【添加跟进按钮】
      this.hasInWhitelist = await this.$http('customer/checkWhitelist', {
        businessType: 'sale_tool_dynamicsFollow_login',
        businessId: this.userInfo.orgNo
      })
        .then((res) => res.data)
        .catch((_) => false)
      return this.hasInWhitelist
    },
    async handleOperation(item) {
      if (item.disabled) {
        return
      }
      const params = {
        serviceId: this.query.serviceId,
        customerId: this.serviceNoInfo.customerId,
        isIndex: 'yes'
      }
      switch (item.name) {
        case '收款':
          if (!this.serviceOrderList || !this.serviceOrderList.length) {
            this.$Toast('该服务号下没有服务单')
            return
          }
          if (!this.serviceNoInfo.name) {
            this.$Toast('客户姓名不能为空')
            return
          }
          if (!this.serviceNoInfo.tel) {
            this.$Toast('客户电话不能为空')
            return
          }
          if (!this.serviceNoInfo.address) {
            this.$Toast('客户地址不能为空')
            return
          }
          params.scope = this.query.serviceType
          break
        case '打标签':
          params.labelType = 'serviceNo'
          break
        case '申请':
          if (!this.serviceNoInfo.regionText) {
            this.$Toast('该客户未完善地区信息')
            return
          }
          if (!this.serviceNoInfo.address) {
            this.$Toast('该客户未完善详细地址信息')
            return
          }
          break
        case '一键建群':
          return await this.customerInfo.createGroup()
        // return this.creatTask(this.serviceId, this.serviceNoInfo.salesmanId === this.userInfo.id)

        case '填写发票':
          params.operationType = 'ADD'
          break
        case '跨商场带单':
          params.brandAndCategoryData = await this.customerInfo.originateValidate()
          break
        case '同商场带单':
          break
        case '跟进':
          break
        case '派尺':
          // eslint-disable-next-line no-case-declarations
          const paichiPermission = await this.getListMenuByAccount({
            menuPermission: 'app_serviceNo_fenpei',
            treeFlag: false,
            filterRangeFlag: false
          })
          if (!paichiPermission.length) {
            this.$Toast('当前操作无权限，请稍后再试,或先联系管理员！')
            return
          }
          if (!this.customer.hasNoDesignerOrder) {
            this.$Toast('服务单均已派尺')
            return
          }

          if (!this.serviceNoInfo.address) {
            this.$Toast('详细地址为空，请补充')
            return
          }
          break
        case '编辑':
          break
        case '变更潜客关系':
          this.$jumpTo({
            name: 'potential-choosePotential',
            params: {
              customerId: this.serviceNoInfo.customerId
            }
          })
          break
        default:
      }
      btnCollector(item.opCollectId)
      // 第三事业部，动态跟踪表单
      if (this.hasInWhitelist && item.name === '添加跟进') {
        await this.$refs.followupFormPopup.showPopup(this.query.serviceId, null)
        // 刷新动态跟进数据
        uni.$on('REFRESH_FOLLOWUP_DATA', () => {
          this.$refs.InteractTrail?.[0]?.fetchDynamicFollowUpData()
        })
      } else if (item.name !== '变更潜客关系') {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.page}?${objectToQuery(params)}`),
            title: item.name
          }
        })
      }
    },
    initBtns() {
      // 设置底部菜单
      this.footBtnList.forEach(async (x) => {
        if (x.name === '派尺') {
          x.disabled = !(this.userMenuHref[x.type] && this.customerInfo && this.customerInfo.hasNoDesignerOrder)
        } else {
          x.disabled = !this.userMenuHref[x.type] || false
        }
      })
      // 设置更多菜单
      this.otherActionList.forEach((x) => {
        x.disabled = !this.userMenuHref[x.type] || false
      })
    },
    actionSheetSelect(e) {
      const index = this.showTabs.findIndex((x) => x.key === e.key)
      this.tabsCurrent = index
      this.tabsClick({ index })
    },
    // 点击tab标签切换
    tabsClick(e) {
      const current = e.index
      this.swiperCurrent = current
      this.tabsAction = 'click'
      this.tabInit(current)
    },
    // 提速tabs切换，页面切换到一半时，tab开始切换
    swiperTransition(e) {
      if (this.tabsAction === 'click') {
        // 防止点击切换、滑动切换冲突。
        return
      }
      const dx = e.detail.dx
      const half = this.systemInfo.screenWidth / 2
      if (dx > 0) {
        if (dx > half && this.tabsAction !== 'right') {
          this.tabsAction = 'right'
          this.tabsCurrent += 1
        } else if (dx < half && this.tabsAction === 'right') {
          this.tabsAction = ''
          this.tabsCurrent -= 1
        }
      } else {
        const abs = Math.abs(dx)
        if (abs > half && this.tabsAction !== 'left') {
          this.tabsAction = 'left'
          this.tabsCurrent -= 1
        } else if (abs < half && this.tabsAction === 'left') {
          this.tabsAction = ''
          this.tabsCurrent += 1
        }
      }
      this.tabInit(this.tabsCurrent)
    },
    // 切换完成后执行重置。
    animationfinish(e) {
      const current = e.detail.current
      this.tabsCurrent = current
      this.tabsAction = ''
      this.tabInit(current)
    },
    // 内页初始化/重新加载
    async tabInit(index, isReload = false) {
      const tab = this.showTabs[index]
      btnCollector('app_serviceNo_tab_' + tab.key)
      if (isReload || !tab.isLoad) {
        this.tabs[tab.key].isLoad = true
        // 数据初始化
        if (tab.business && tab.business.length) {
          await this.customerInfo.init(tab.business, isReload)
        }

        await asyncdDelay(100)
        // 内部数据初始化
        const ref = this.$refs[tab.key]
        if (isArray(ref)) {
          if (ref[0] && ref[0].init) {
            ref[0].init()
          }
        } else if (ref && ref.init) {
          ref.init()
        }
      }
    },
    // 初始化窗口高度。
    async initSwiperHeight(retryTimes = 0) {
      const eleInfoCard = uni.createSelectorQuery().in(this).select('.info-card-panel')
      const eleTabs = uni.createSelectorQuery().in(this).select('.my-tabs')
      const eleBottom = uni.createSelectorQuery().in(this).select('.bottom-btn-panel')
      if (!eleTabs || !eleBottom) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initSwiperHeight(retryTimes + 1)
        }, 200)
        return
      }
      const getStyle = (ele) => {
        return new Promise((resolve, reject) => {
          ele.boundingClientRect((data) => resolve(data)).exec()
        })
      }

      const eleInfoCardStyle = await getStyle(eleInfoCard)
      const eleTabsStyle = await getStyle(eleTabs)
      const eleBottomStyle = await getStyle(eleBottom)

      this.swiperHeight =
        'calc(100vh - ' + (eleInfoCardStyle.height + eleTabsStyle.height * 2 + eleTabsStyle.left + eleBottomStyle.height) + 'px)'

      this.bottomBtnPlaceholderHeight = `${eleBottomStyle.height}px`
    },
    // 获取商场事业线
    async getMarketClassify() {
      const { status, data } = await this.$http('common/selectOrgBelongMarketClassifyListByOrgId', { orgId: this.serviceNoInfo?.orgId })
      if (!status) {
        return
      }
      this.currentOrgClassify = data.map((item) => item.orgBelongMarketClassify)
    }
  },
  onReady() {
    this.$nextTick(() => {
      if (this.query.eventName && this.query.eventName === 'FOLLOW_UP_FORM_POPUP') {
        uni.$emit('FOLLOW_UP_FORM_POPUP', null)
        // 刷新动态跟进数据
        uni.$on('REFRESH_FOLLOWUP_DATA', () => {
          this.$refs.InteractTrail?.[0]?.fetchDynamicFollowUpData()
        })
      }
    })
  },
  async onLoad(query) {
    const { serviceId, customerId } = query
    this.query = query
    // 初始化信息卡
    await this.selectDictMapByCon({ dictTypeList: ['ROOT_MTDS_source_channel'] }) // 渠道来源
    if (!this.customerInfo || this.customerInfo.params.serviceId !== serviceId) {
      const customer = new Customer({ serviceId, customerId })
      await customer.init(InfoCardBusiness)
      this.customer = customer
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitCustomer', customer)
    } else {
      this.customer = this.customerInfo
    }

    // 获取权限
    await this.checkUserMenuToPost({
      href: [{ type: 'LOST_ARTICLES_SYS' }].concat(this.footBtnList, this.otherActionList).map((x) => x.type)
    })

    // 初始化按钮
    this.initBtns()

    // 初始化窗口高度。
    this.$nextTick(function () {
      this.initSwiperHeight()
      // 初始化第一页
      this.tabInit(0, true)
      if (query && query.tabKey) {
        this.tabsCurrent = Number(query.tabKey)
        this.tabsClick({ index: Number(query.tabKey) })
      }
    })

    uni.$on('modal-init', (e) => {
      this.$refs.modal.init(e)
    })
    this.getMarketClassify()

    uni.$on('showProjectCard', ({ customerId }) => {
      this.query.zhHomeCustomerCOCustomerId = customerId
      console.log(7878, customerId, this.query)
    })
  },
  onUnLoad() {
    uni.$off('modal-init')
    uni.$off('showProjectCard')
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.customerInfo.init(InfoCardBusiness, true)
    this.tabInit(this.tabsCurrent, true)
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 200)
  },
  async onShow() {
    if (this.customer) {
      this.customer.init(InfoCardBusiness, true)
      this.initBtns()
    }
    // 监听动态跟进弹窗的弹出 NOTE: 仅OP-DJG1, 其他业务线不监听
    await this.checkWhitelist()
    if (this.hasInWhitelist) {
      uni.$on('FOLLOW_UP_FORM_POPUP', (row = null) => {
        this.cachedFollowupRow = row // 缓存当前弹出的跟进信息
        this.$refs.followupFormPopup.showPopup(this.query.serviceId, row)
      })
    }
  },
  onHide() {
    // 离开页面注销动态跟进弹窗的监听
    uni.$off('FOLLOW_UP_FORM_POPUP')
    this.cachedFollowupRow = null // 缓存的跟进信息置空
  }
}
</script>
<style lang="scss" scoped>
.customer-info-panel {
  position: relative;
  .customer-info-bg {
    height: 473rpx;
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    z-index: -1;
    background: linear-gradient(360deg, #f2f4f7 0%, #5779cc 100%);
  }
  .components-panel {
    border-radius: 20rpx;
    overflow: hidden;
  }
  .my-tabs {
    border-bottom: 1rpx solid #eee;
  }
}
.back-icon-panel {
  width: 80rpx;
  padding-right: 8rpx;
  height: 64rpx;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 32rpx;
  border: 1rpx solid rgba(0, 0, 0, 0.1);
  box-shadow: 5rpx 5rpx 5rpx rgba(0, 0, 0, 0.1);
}
.bottom-btn-panel {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  border-top: 1rpx solid #eee;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    background: #f6faff;
    border-radius: 44rpx;
    border: 1rpx solid #e5f0fd;
    text-align: center;
    font-size: 32rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #4378ff;
    & + .btn {
      margin-left: 16rpx;
    }
    &:active {
      opacity: 0.5;
    }
    &.disabled {
      opacity: 0.5;
    }
  }
}
.bottom-btn-safe-padding-bottom {
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
}
</style>

<template>
  <div>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="customer-info-panel">
      <div class="customer-info-bg"></div>
      <!-- 信息卡 -->
      <InfoCard />
      <!-- <u-action-sheet
        :actions="showTabs"
        :show="actionSheetShow"
        :closeOnClickOverlay="true"
        :closeOnClickAction="true"
        :safeAreaInsetBottom="true"
        cancelText="取消"
        @close="actionSheetShow = false"
        @select="actionSheetSelect"
      ></u-action-sheet> -->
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
            <!-- <view slot="right" class="op-p-sm" @tap="actionSheetShow = true">
              <u-icon name="list" size="21" bold></u-icon>
            </view> -->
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

            <!-- 方案报价 -->
            <Programme v-else-if="item.key === 'Programme'" ref="Programme" :showFoot="showFoot" />

            <!-- 跟进记录 -->
            <FollowupRecords v-else-if="item.key === 'FollowupRecords'" :showFoot="showFoot" ref="FollowupRecords" />
          </swiper-item>
        </swiper>
      </div>
    </div>
    <!-- 底部按钮及占位 -->
    <div :style="{ height: bottomBtnPlaceholderHeight }"></div>
    <div class="bottom-btn-panel op-bg-fff op-flex op-flex-between op-p-lg bottom-btn-safe-padding-bottom" v-if="showFoot">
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
  </div>
</template>
<script>
import { btnCollector } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import { isArray, objectToQuery, asyncdDelay } from '@/utils/tools'
import PotentialCustomer from '@/store/crm/PotentialCustomer.class.js'

import InfoCard from './components/InfoCard.vue'
import InteractTrail from './components/InteractTrail.vue'
import BaseInfo from './components/BaseInfo.vue'
import Programme from './components/Programme.vue'
import FollowupRecords from './components/FollowupRecords.vue'
import env from '@/utils/env'
import { ShowInfo, Confirm } from '@/utils/dialog'

// 信息卡需要加载的内容
const InfoCardBusiness = ['potentialInfo', 'labelListWxcp']

export default {
  components: {
    InfoCard,
    InteractTrail,
    BaseInfo,
    Programme,
    FollowupRecords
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
        BaseInfo: { name: '基本信息', isLoad: false, sort: 1 },
        Programme: { name: '方案报价', isLoad: false, sort: 2 },
        FollowupRecords: { name: '跟进记录', isLoad: false, sort: 3 }
      },
      showOtherActionList: false,
      footBtnList: [
        // {
        //   name: '发消息',
        //   type: 'potentialCustomer_sent_message',
        //   disabled: true,
        //   opCollectId: 'potential_send_message'
        // },
        {
          name: '跟进',
          type: 'potentialCustomer_follow',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addFollow`,
          disabled: true,
          opCollectId: 'potential_addFollow'
        },
        {
          name: '关联客户',
          type: 'potentialCustomer_relative',
          page: `${env.aiUrl}/potential/#/pages/potential/selectCustomer`,
          disabled: true,
          opCollectId: 'potential_relative'
        }
      ],
      otherActionList: [
        {
          name: '打标签',
          type: 'potentialCustomer_set_label',
          page: `${env.aiUrl}/potential/#/pages/public/setLabel`,
          disabled: true,
          opCollectId: 'potential_set_label'
        },
        {
          name: '删除',
          type: 'potentialCustomer_delete',
          disabled: true,
          opCollectId: 'potential_delete'
        }
      ],
      showFoot: true
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuPermission', 'potentialCustomerInfo']),
    showTabs() {
      return Object.keys(this.tabs)
        .map((key) => ({ ...this.tabs[key], key }))
        .sort((a, b) => a.sort - b.sort)
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost']),

    async handleOperation(item) {
      console.log('handleOperation', { ...item })
      if (item.disabled) {
        return
      }
      btnCollector(item.opCollectId)
      let params = {}
      switch (item.name) {
        case '发消息':
          return this.sendMessage()
        case '打标签':
          params = {
            labelType: 'potential',
            potentialCustomerId: this.query.potentialCustomerId
          }
          break
        case '删除':
          return this.deletePotentialCustomer()

        case '跟进':
          params = {
            type: 'potentialCustomer',
            serviceId: this.query.potentialCustomerId
          }
          break
        case '关联客户':
          if (this.query.potCusStatusDesc && this.query.potCusStatusDesc === '已建档') {
            this.$Toast('该潜客已关联客户')
            return
          } else {
            return this.selectCustomer()
          }
        // return this.selectCustomer()
        default:
      }

      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${item.page}?${objectToQuery(params)}`),
          title: item.name
        }
      })
    },
    selectCustomer() {
      const callback = 'on-potential-info-selector-customer'
      uni.$off(callback)
      uni.$once(callback, async (rs) => {
        if (rs && rs.selectDataList && rs.selectDataList[0]) {
          const customer = rs.selectDataList[0]
          console.log('customer', customer)
          await asyncdDelay(200)
          Confirm({
            title: '提示',
            content: `确定将潜客[${this.potentialCustomerInfo.potentialInfo.nickName}]关联到客户[${customer.customerName}]下?`,
            confirm: async () => {
              const params = {
                id: this.potentialCustomerInfo.potentialInfo.id,
                customerId: customer.customerId
              }
              const { status, message } = await this.$http('customer/potentialCustomerBind', params)
              if (status) {
                this.$Toast('关联成功')
                uni.$emit('refreshCustomer', { tabIndex: 1 })
              } else {
                this.$Toast(message, '关联失败')
              }
            }
          })
        }
      })
      this.$jumpTo({
        name: 'choose-customer',
        params: {
          autoBack: 'yes',
          model: 'single',
          hideTabs: 'potential',
          potentialCustomerId: this.potentialCustomerInfo.potentialInfo.id,
          showTab: false,
          callback
        }
      })
    },
    // 发消息
    sendMessage() {
      const { environment } = uni.getSystemInfoSync()
      const info = this.potentialCustomerInfo && this.potentialCustomerInfo.potentialInfo
      if (environment === 'wxwork' && info && info.openid) {
        wx.openEnterpriseChat({
          userIds: '',
          externalUserIds: info.openid,
          groupName: '',
          chatId: '',
          complete: (res) => {
            console.info(JSON.stringify(res))
          }
        })
      } else {
        ShowInfo('温馨提示', '邀请客户添加您的企微就可以直接给客户发消息了')
      }
    },
    // 删除
    deletePotentialCustomer() {
      Confirm({
        title: '温馨提示',
        content: '确定删除此潜在客户吗?',
        confirm: async () => {
          const { status, message } = await this.$http('customer/potentialCustomerDelete', {
            potentialCustomerIds: [this.query.potentialCustomerId]
          })
          if (!status) {
            this.$Toast(message || '删除失败')
          } else {
            this.$back()
          }
        }
      })
    },
    initBtns() {
      // 设置底部菜单
      this.footBtnList.forEach(async (x) => {
        x.disabled = !this.userMenuPermission[x.type] || false
        // 140309546 -> 欧派家居集团·小程序-荐客有礼
        if (x.type === 'potentialCustomer_relative' && this.query.sourceChannel === '140309546') {
          x.name = '关联/建档'
        }
      })
      // 设置更多菜单
      this.otherActionList.forEach((x) => {
        x.disabled = !this.userMenuPermission[x.type] || false
      })
    },
    actionSheetSelect(e) {
      // console.log('actionSheetSelect', e)
      const index = this.showTabs.findIndex((x) => x.key === e.key)
      this.tabsCurrent = index
      this.tabsClick({ index })
    },
    // 点击tab标签切换
    tabsClick(e) {
      // console.log('tabsClick', e)
      const current = e.index
      this.swiperCurrent = current
      this.tabsAction = 'click'
      this.tabInit(current)
    },
    // 提速tabs切换，页面切换到一半时，tab开始切换
    swiperTransition(e) {
      // console.log('swiperTransition', e)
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
      // console.log('animationfinish', e)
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
          await this.potentialCustomerInfo.init(tab.business, isReload)
        }
        // 内部数据初始化
        await asyncdDelay(100)
        const ref = this.$refs[tab.key]
        // console.log('ref', ref, isArray(ref))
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

      const eleTabsStyle = await getStyle(eleTabs)
      const eleBottomStyle = await getStyle(eleBottom)

      this.swiperHeight = 'calc(100vh - ' + (eleTabsStyle.height + eleTabsStyle.left + (eleBottomStyle ? eleBottomStyle.height : 0)) + 'px)'

      if (eleBottomStyle) {
        this.bottomBtnPlaceholderHeight = `${eleBottomStyle.height}px`
      }
    }
  },
  async onLoad(query) {
    const { potentialCustomerId } = query
    this.query = query
    this.showFoot = this.query && this.query.deleted && this.query.deleted === '0'
    // 初始化信息卡
    await this.selectDictMapByCon({ dictTypeList: ['ROOT_MTDS_source_channel'] }) // 渠道来源
    if (!this.potentialCustomerInfo || this.potentialCustomerInfo.params.potentialCustomerId !== potentialCustomerId) {
      const customer = new PotentialCustomer({ potentialCustomerId })
      await customer.init(InfoCardBusiness)
      this.customer = customer
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitPotentialCustomer', customer)
    } else {
      this.customer = this.potentialCustomerInfo
    }

    // 获取权限
    await this.checkUserMenuToPost({
      permission: [].concat(this.footBtnList, this.otherActionList).map((x) => x.type)
    })

    // 初始化按钮
    this.initBtns()

    // 初始化窗口高度。
    this.$nextTick(function () {
      this.initSwiperHeight()
      // 初始化第一页
      this.tabInit(0)
      // this.tabsClick({ index: 5 })
    })

    uni.$on('modal-init', (e) => {
      this.$refs.modal.init(e)
    })
  },
  onUnLoad() {
    uni.$off('modal-init')
  },
  // onPageScroll(e) {
  //   console.log('onPageScroll', e)
  // },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.potentialCustomerInfo.init(InfoCardBusiness, true)
    this.tabInit(this.tabsCurrent, true)
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 200)
  },
  onShow() {
    // console.log('onShow')
    if (this.customer) {
      // console.log('onShow init')
      this.customer.init(InfoCardBusiness, true)
    }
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

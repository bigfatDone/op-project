<template>
  <div>
    <div class="customer-info-panel">
      <div class="customer-info-bg"></div>
      <!-- 信息卡 -->
      <InfoCard />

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

            <!-- 基本信息 -->
            <BaseInfo v-else-if="item.key === 'BaseInfo'" ref="BaseInfo" />

            <!-- 跟进记录 -->
            <FollowupRecords v-else-if="item.key === 'FollowupRecords'" ref="FollowupRecords" :reportId="reportId" />

            <!-- 客户信息 -->
            <ServiceNoList v-else-if="item.key === 'ServiceNoList'" ref="ServiceNoList" />
          </swiper-item>
        </swiper>
      </div>
    </div>
    <!-- 底部按钮及占位 -->
    <div :style="{ height: bottomBtnPlaceholderHeight }"></div>

    <sl-modal ref="modal"></sl-modal>
  </div>
</template>
<script>
import { btnCollector } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import { isArray, asyncdDelay } from '@/utils/tools'
import Report from '@/store/crm/Report.class.js'
import InfoCard from './components/InfoCard.vue'
import BaseInfo from './components/BaseInfo.vue'
import FollowupRecords from '../addFollow/components/FollowupRecords.vue'
import ServiceNoList from './components/ServiceNoList.vue'

// 信息卡需要加载的内容
const InfoCardBusiness = ['reportInfo']

export default {
  components: { InfoCard, BaseInfo, FollowupRecords, ServiceNoList },
  data() {
    return {
      query: null,
      reportId: '',
      customer: null,
      report: null,
      tabsCurrent: 0,
      tabsAction: '',
      swiperCurrent: 0,
      swiperHeight: '500px',
      bottomBtnPlaceholderHeight: '0px',
      actionSheetShow: false,
      tabs: {
        BaseInfo: { name: '基本信息', isLoad: false, sort: 1, business: ['reportInfo'] },
        FollowupRecords: { name: '跟进记录', isLoad: false, sort: 2, business: ['reportInfo'] },
        ServiceNoList: { name: '查看客户信息', isLoad: false, sort: 3, business: ['reportInfo'] }
      },
      showOtherActionList: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuPermission', 'reportInfo']),
    showTabs() {
      return Object.keys(this.tabs)
        .map((key) => ({ ...this.tabs[key], key }))
        .sort((a, b) => a.sort - b.sort)
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost']),

    // 点击tab标签切换
    tabsClick(e) {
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
          await this.reportInfo.init(tab.business, isReload)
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
    const { reportId } = query
    this.query = query
    // 初始化信息卡
    await this.selectDictMapByCon({ dictTypeList: ['ROOT_MTDS_report_status'] }) // 渠道来源
    if (!this.reportInfo || this.reportInfo.params.reportId !== reportId) {
      const report = new Report({ reportId })
      await report.init(InfoCardBusiness)
      this.report = report
      // 将页面初始化的服务号信息存入store
      this.$store.commit('visitReport', report)
    } else {
      this.report = this.reportInfo
    }
    this.reportId = query.reportId

    // 初始化窗口高度。
    this.$nextTick(function () {
      this.initSwiperHeight()
      // 初始化第一页
      this.tabInit(0)
      // this.tabsClick({ index: 5 })
    })
  },
  // onPageScroll(e) {
  //   console.log('onPageScroll', e)
  // },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.reportInfo.init(InfoCardBusiness, true)
    this.tabInit(this.tabsCurrent, true)
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 200)
  },
  onShow() {
    // console.log('onShow')
    if (this.customer) {
      // console.log('onShow init')
      this.reportInfo.init(InfoCardBusiness, true)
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

<template>
  <div>
    <sl-navbar :showSearchBtn="false" :title="pageTitle"></sl-navbar>
    <div class="customer-info-panel">
      <div class="customer-info-bg"></div>
      <!-- 信息卡 -->
      <InfoCard class="info-card-panel" :serviceId="query.serviceId" :statusDesc="query.statusDesc" />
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

            <!-- 项目信息 -->
            <ProjectInfo v-if="item.key === 'ProjectInfo'" ref="ProjectInfo"></ProjectInfo>

            <!-- 收款记录 -->
            <FinancialRecords v-else-if="item.key === 'FinancialRecords'" ref="FinancialRecords" />

            <!-- 装修进度 -->
            <DecorProcess v-else-if="item.key === 'DecorProcess'" ref="DecorProcess" />

            <!-- 请款信息 -->
            <PaymentRecord v-else-if="item.key === 'PaymentRecord'" ref="PaymentRecord" />

            <!-- 电子签记录 -->
            <SignRecord v-else-if="item.key === 'SignRecord'" ref="SignRecord" />
          </swiper-item>
        </swiper>
      </div>
    </div>
    <sl-modal ref="modal"></sl-modal>

    <u-popup :show="showInvalid" mode="center">
      <view class="invalid-form">
        <div class="invalid-title">作废</div>
        <div class="invalid-label">
          <span class="red-text">*</span>
          <span class="invalid-label-text">作废协议</span>
          <span class="red-text">
            (支持pdf格式，文件大小不超过5M，文件中必须有“甲方（签名）：”“乙方（签章）：”“丙方（签章）：”，否则将签约失败。)
          </span>
        </div>
        <sl-upload
          v-model="invalidForm.attachmentList"
          accept="file"
          :width="294 / 4"
          :height="294 / 4"
          :maxSize="5 * 1024 * 1024"
          :maxCount="1"
          isPrivate
          listType="text"
        ></sl-upload>
        <view class="btn-box op-flex-x-center">
          <view class="op-flex-1 op-m-r-lg">
            <u-button size="small" @click="closeInvalid">取消</u-button>
          </view>
          <view class="op-flex-1 op-m-r-lg">
            <u-button type="primary" size="small" :disabled="invalidLoading" @click="handleInvalid">确定</u-button>
          </view>
        </view>
      </view>
    </u-popup>
  </div>
</template>
<script>
import { btnCollector } from '@/utils/tools'
import { mapGetters, mapActions } from 'vuex'
import { isArray } from '@/utils/tools'
import Customer from '@/store/crm/Customer.class.js'

import InfoCard from './components/InfoCard.vue'
import ProjectInfo from './components/ProjectInfo.vue'
import FinancialRecords from './components/FinancialRecords.vue'
import DecorProcess from './components/DecorProcess.vue'
import PaymentRecord from './components/PaymentRecord.vue'
import SignRecord from './components/SignRecord.vue'
import { handleOssKey } from './decorationTool.js'

// 信息卡需要加载的内容
const InfoCardBusiness = ['serviceNoInfo', 'serviceOrderList', 'labelList', 'labelListWxcp']

export default {
  components: {
    InfoCard,
    ProjectInfo,
    FinancialRecords,
    DecorProcess,
    PaymentRecord,
    SignRecord
  },
  data() {
    return {
      pageTitle: '',
      query: null,
      customer: null,
      tabsCurrent: 0,
      tabsAction: '',
      swiperCurrent: 0,
      swiperHeight: '500px',
      actionSheetShow: false,
      tabs: {
        ProjectInfo: { name: '项目信息', isLoad: false, sort: 1 },
        FinancialRecords: { name: '收款记录', isLoad: false, sort: 2 },
        DecorProcess: { name: '装修进度', isLoad: false, sort: 3 },
        PaymentRecord: { name: '请款信息', isLoad: false, sort: 4 },
        SignRecord: { name: '电子签记录', isLoad: false, sort: 5 }
      },
      showInvalid: false,
      currentInvalid: null,
      invalidForm: {
        attachmentList: []
      },
      invalidLoading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref', 'customerInfo']),
    showTabs() {
      return Object.keys(this.tabs)
        .map((key) => ({ ...this.tabs[key], key }))
        .sort((a, b) => a.sort - b.sort)
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost', 'getListMenuByAccount']),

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
      btnCollector('app_decoration_tab_' + tab.key)
      if (isReload || !tab.isLoad) {
        this.tabs[tab.key].isLoad = true
        // 内部数据初始化
        const ref = this.$refs[tab.key]
        if (isArray(ref)) {
          if (ref[0] && ref[0].init) {
            ref[0].init(this.query)
          }
        } else if (ref && ref.init) {
          ref.init(this.query)
        }
      }
    },
    // 初始化窗口高度。
    async initSwiperHeight(retryTimes = 0) {
      const eleTabs = uni.createSelectorQuery().in(this).select('.my-tabs')
      if (!eleTabs) {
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
      this.swiperHeight = 'calc(100vh - ' + (eleTabsStyle.bottom + 12) + 'px)'
    },
    closeInvalid() {
      this.currentInvalid = null
      this.invalidForm.attachmentList = []
      this.showInvalid = false
    },
    async handleInvalid() {
      if (this.invalidForm.attachmentList.length < 1) {
        this.$Toast('请上传作废协议')
        return
      }
      this.invalidLoading = true
      const { status, message } = await this.$http('decoration/startEContractInvalidFlow', {
        econtractId: this.currentInvalid.id,
        attachmentList: handleOssKey(this.invalidForm.attachmentList)
      })
      this.invalidLoading = false
      this.$Toast(message)
      if (status) {
        uni.$emit('invalid-done')
        this.closeInvalid()
      }
    }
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
    uni.$on('invalid-contract', (item) => {
      this.currentInvalid = item
      this.showInvalid = true
    })
  },
  onUnLoad() {
    uni.$off('modal-init')
    uni.$off('invalid-contract')
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.customerInfo.init(InfoCardBusiness, true)
    this.tabInit(this.tabsCurrent, true)
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 200)
  },
  onShow() {
    const tab = this.showTabs[this.tabsCurrent]
    if (tab && tab.isLoad) {
      this.tabInit(this.tabsCurrent, true)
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
.bottom-btn-safe-padding-bottom {
  padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS < 11.2 */
  padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  /* 兼容 iOS >= 11.2 */
}
.invalid-form {
  padding: 20rpx;
  .invalid-title {
    padding-bottom: 20rpx;
    font-size: 28rpx;
    font-weight: bold;
    color: #333;
    text-align: center;
  }
  .invalid-label {
    margin-bottom: 20rpx;
    font-size: 24rpx;
    .invalid-label-text {
      margin: 0 4rpx;
    }
    .red-text {
      color: red;
    }
  }
  .btn-box {
    margin-top: 50rpx;
    background: #fff;
  }
}
</style>

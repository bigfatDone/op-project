<template>
  <view class="op-height-100vh">
    <view class="cooperate-info-panel">
      <view class="cooperate-info-bg op-flex-y-center op-p-l-20">
        <view class="back-icon"><sl-icon name="icon-fanhui" size="32rpx" color="#333" @click="routeBack()" bold></sl-icon></view>
      </view>
      <!-- 信息卡 -->
      <CompanyInfo
        v-if="isCompany"
        ref="CompanyInfoRef"
        class="info-card-panel"
        :companyInfo="companyInfo"
        :companyCountData="companyCountData"
      />

      <!-- 信息卡 -->
      <BaseInfo
        v-else
        class="info-card-panel"
        :detail="detail"
        :brokerCountData="brokerCountData"
        :tagType="tagType"
        :companyId="companyId"
        @refresh="routeBack()"
      />

      <!--记录列表 -->
      <view class="components-panel op-m-x-lg op-m-t-sm">
        <!-- Tabs -->
        <view id="tabs-panel" class="tabs-panel op-flex op-p-x-lg">
          <view
            class="tabs-panel-item"
            :class="{ active: index === currentTabIndex }"
            @click="tabsClick(index)"
            v-for="(item, index) in tabList"
            :key="item.value"
          >
            {{ item.name }}
          </view>
        </view>

        <scroll-view v-if="currentTabIndex === 0 && tagType === 'company'" :scroll-x="true" style="width: 100%; white-space: nowrap">
          <view class="tag-wrap op-flex op-p-t-lg">
            <view
              class="tag-item op-flex-xy-center op-m-r-base"
              :class="{ 'active-tag': item.value === currentTag }"
              v-for="(item, index) in customerStatusList"
              :key="index"
              @click="tagChange(item.value)"
            >
              {{ item.label }}
              <view class="badge">{{ item.badge || 0 }}</view>
            </view>
          </view>
        </scroll-view>

        <scroll-view scroll-y class="op-height-100 op-p-b-20" :style="{ height: swiperHeight }">
          <!-- 带单记录 -->
          <view class="content-panel op-flex-1 op-flex-shrink" v-show="currentTabIndex === 0">
            <BringOrderList ref="BringOrderListRef"></BringOrderList>
          </view>
          <!-- 佣金结算记录 -->
          <view class="content-panel op-flex-1 op-flex-shrink" v-show="currentTabIndex === 1">
            <CommissionSettlementList
              ref="CommissionSettlementListRef"
              :swiperHeight="swiperHeight"
              :companyId="companyId"
            ></CommissionSettlementList>
          </view>
          <view class="content-panel op-flex-1 op-flex-shrink" v-show="currentTabIndex === 2">
            <MemberList ref="memberListRef" :swiperHeight="swiperHeight"></MemberList>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- 底部按钮 -->
    <view
      class="bottom-btn-panel bottom-btn-safe-padding-bottom op-bg-fff op-flex op-flex-row op-p-lg"
      v-if="detail.status === 'cancel_confirming' || companyInfo.status === 'cancel_confirming'"
    >
      <div class="btn reject" @click="showRejectResonPopup = true">驳回</div>
      <div class="btn" @click="handleConfirmCancel">确认取消合作</div>
    </view>

    <!-- 驳回弹窗 -->
    <u-popup
      :show="showRejectResonPopup"
      mode="center"
      @close="showRejectResonPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">温馨提示</view>
        <view class="content op-flex-column">
          <view class="op-required:before op-p-b-sm">驳回原因：</view>
          <u--textarea v-model="rejectReason" maxlength="100" count disabledColor="transparent" placeholder="请输入驳回原因"></u--textarea>
        </view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="handleCloseRejectResonPopup">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleReject">确认驳回</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate, btnCollector, asyncdDelay } from '@/utils/tools'
import CompanyInfo from './components/CompanyInfo.vue'
import BaseInfo from './components/BaseInfo.vue'
import BringOrderList from '../components/BringOrderList.vue'
import CommissionSettlementList from '../components/CommissionSettlementList.vue'
import MemberList from '../components/MemberList.vue'
import { cooperateStatusMap } from '@/pages-super-broker/static/index'

export default {
  components: {
    CompanyInfo,
    BaseInfo,
    MemberList,
    BringOrderList,
    CommissionSettlementList
  },
  data() {
    return {
      isCompany: false,
      tagType: '',
      showPicker: false,
      currentTabIndex: 0,
      swiperCurrentIndex: 0,
      swiperHeight: '500px',
      sourceFrom: '', // 场景
      brokerId: '', // 中介ID
      todoId: '', // 待办ID
      cooperateId: '', // 合作ID
      companyId: '', // 企业ID
      belongCompany: false,
      tabQuery: {},
      companyInfo: null,
      companyCountData: {},
      brokerCountData: {},
      detail: {},
      currentTag: 'all',
      customerStatusList: [],
      tabList: [
        {
          value: 'bringOrder',
          name: '带单记录'
        },
        {
          value: 'settlement',
          name: '佣金结算记录'
        }
      ],
      showRejectResonPopup: false,
      rejectReason: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  destroyed() {
    this.$storage.removeItem('BROKER_COMPANY_INFO')
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    routeBack() {
      btnCollector('sale-tool-navbar-back')
      this.$back()
    },
    tabsClick(index) {
      this.currentTabIndex = index
      const query = {
        belongCompany: this.belongCompany,
        orgId: this.query?.orgId || '',
        brokerId: this.brokerId,
        companyId: this.companyId
      }
      this.tabQuery = query
      if (this.currentTabIndex === 0) {
        this.getBringOrderList()
      } else if (this.currentTabIndex === 1) {
        this.$refs.CommissionSettlementListRef && this.$refs.CommissionSettlementListRef.initStart(query)
      } else if (this.currentTabIndex === 2) {
        this.$refs.memberListRef && this.$refs.memberListRef.initStart(query)
      }
    },
    tagChange(val) {
      if (this.currentTag === val) {
        return
      }
      this.currentTag = val
      this.getBringOrderList()
    },
    getBringOrderList() {
      this.$refs?.BringOrderListRef?.initStart({
        status: this.currentTag === 'all' ? '' : this.currentTag,
        ...this.tabQuery
      })
    },
    async getTagStatic() {
      if (!this.companyId) {
        return
      }
      const { status, message, data } = await this.$http('broker/getStatistics', { companyId: this.companyId })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      const TagBadgeMap = {
        customerTotal: 0, // 全部
        customerWaitCustomerConfirm: 0, // 待客户确认数量
        customerWaitConfirm: 0, // 待接收数量
        customerReportedOrder: 0, // 已报备数量
        customerEnteredShop: 0, // 已进店数量
        customerMeasured: 0, // 已量尺数量
        customerPaidDeposit: 0, // 已交定数量
        customerSignedContract: 0, // 已签合同数量
        customerHaveProductionOrder: 0, // 已下单数量
        customerInstalled: 0, // 已安装数量
        customerInvalid: 0 // 已失效数量
      }
      Object.keys(TagBadgeMap).forEach((key) => {
        TagBadgeMap[key] = data[key] || 0
        const str = key.replace(/customer/, '').toLowerCase()
        this.customerStatusList.forEach((item) => {
          const str1 = item.value.replaceAll('_', '').toLowerCase()
          if (item.value === 'all') {
            item.badge = data['customerTotal']
          } else if (str1 === str) {
            item.badge = data[key]
          }
        })
      })
    },
    async getDictData() {
      const dictMap = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_BROKER_customer_status']
      })
      if (!dictMap) {
        return
      }
      this.customerStatusList = (dictMap['ROOT_MTDS_BROKER_customer_status'] || []).map((item) => {
        return {
          label: item.label,
          value: item.value,
          badge: 0
        }
      })
    },
    async getDetail() {
      if (!this.brokerId) {
        return
      }
      const { status, data, message } = await (this.belongCompany
        ? this.$http('broker/companyBrokerInfo', {
            id: this.brokerId,
            orgId: this?.userInfo?.orgId
          })
        : this.$http('broker/getBrokerDetail', {
            brokerId: this.brokerId,
            orgId: this?.userInfo?.orgId
          }))
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.detail = JSON.parse(JSON.stringify(data))
      if (this.belongCompany) {
        this.detail.statusName = cooperateStatusMap[this.detail.cooperationStatus]
      } else {
        this.detail.statusName = cooperateStatusMap[this.detail.status]
      }
      this.detail.diffDays = this.handleDayNum(this.detail.cooperationTime)
    },
    async getCompanyDetail() {
      this.companyInfo = this.$storage.getItem('BROKER_COMPANY_INFO') || null
      if (!this.companyId || this.companyInfo) {
        return
      }

      const { status, data, message } = await this.$http('broker/getCompanyList', {
        pageNo: 1,
        pageSize: 20,
        companyId: this.companyId,
        orgId: this?.userInfo?.orgId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      if (!data || !data?.length) {
        this.companyInfo = null
        return
      }
      this.companyInfo = data[0]
      this.companyInfo.statusName = cooperateStatusMap[this.companyInfo.status]
      this.companyInfo.diffDays = this.handleDayNum(this.companyInfo.cooperationTime)
    },
    async getCompanyStatics() {
      if (!this.companyId) {
        return
      }
      const { status, data, message } = await this.$http('broker/companyStatistics', {
        companyId: this.companyId,
        orgId: this?.userInfo?.orgId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.companyCountData = data || {}
    },
    async getBrokerStatics() {
      if (!this.brokerId) {
        return
      }
      const { status, data, message } = await this.$http('broker/brokerStatistics', {
        brokerId: this.brokerId,
        belongCompany: this.belongCompany,
        orgId: this?.userInfo?.orgId
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.brokerCountData = data || {}
    },

    // 计算月数
    handleDayNum(date) {
      if (!date) {
        return 0
      }
      const target = new Date(date)
      target.setHours(0, 0, 0, 0)
      const now = new Date()
      const diffTime = Math.abs(Number(target) - Number(now)) // 计算毫秒差
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // 转换为天数
      return diffDays
    },

    // 确认取消合作
    async handleConfirmCancel() {
      if (!this.brokerId && !this.companyId) {
        return
      }
      const params = {
        todoId: this.todoId,
        brokerId: this.brokerId,
        companyId: this.companyId,
        orgId: this?.userInfo?.orgId,
        status: 'canceled'
      }
      const { status, message } = await this.$http('broker/handleCancel', params)
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      this.$Toast('取消成功！')
      await asyncdDelay(500)
      uni.$emit('refreshBrokerTodo')
      uni.navigateBack()
    },

    // 驳回
    async handleReject() {
      if (!this.brokerId && !this.companyId) {
        return
      }
      if (!this.rejectReason) {
        this.$Toast('请填写驳回原因！')
        return
      }
      this.showRejectResonPopup = false
      const params = {
        todoId: this.todoId,
        brokerId: this.brokerId,
        companyId: this.companyId,
        orgId: this?.userInfo?.orgId,
        status: 'cooperating',
        orgCancelRejectReason: this.rejectReason
      }
      const { status, message } = await this.$http('broker/handleCancel', params)
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      this.$Toast('驳回成功！')
      await asyncdDelay(500)
      this.getDetail()
      this.getCompanyDetail()
      this.rejectReason = ''
      uni.$emit('refreshBroker', { tabType: 'cooperate' })
      if (this.sourceFrom === 'todo') {
        uni.$emit('refreshBrokerTodo')
        uni.navigateBack()
      }
    },
    handleCloseRejectResonPopup() {
      this.showRejectResonPopup = false
      this.rejectReason = ''
    },

    // 初始化窗口高度。
    async initSwiperHeight(retryTimes = 0) {
      const eleInfoCard = uni.createSelectorQuery().in(this).select('.info-card-panel')
      const eleTabs = uni.createSelectorQuery().in(this).select('.tabs-panel')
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
      if (eleBottomStyle?.height) {
        this.swiperHeight =
          'calc(100vh - ' + (eleInfoCardStyle?.height + eleTabsStyle?.height + eleTabsStyle?.left + eleBottomStyle?.height + 100) + 'px)'
      } else {
        this.swiperHeight = 'calc(100vh - ' + (eleInfoCardStyle?.height + eleTabsStyle?.height + eleTabsStyle?.left + 100) + 'px)'
      }
    }
  },
  async onLoad(query) {
    this.query = query
    this.tagType = query?.tagType || 'person'
    this.cooperateId = query?.cooperateId || ''
    this.todoId = query?.todoId || ''
    this.brokerId = query?.brokerId || ''
    this.companyId = query?.companyId || ''
    if (query?.belongCompany) {
      this.belongCompany = true
    }
    if (query?.sourceFrom) {
      this.sourceFrom = query?.sourceFrom
    }
    await this.getDictData()
    await this.getTagStatic()
    if (query?.tagType === 'company') {
      this.isCompany = true
      this.tabList.push({ value: 'memberList', name: '成员列表' })
      await this.getCompanyStatics()
      await this.getCompanyDetail()
    } else {
      await this.getDetail()
      await this.getBrokerStatics()
    }
    // 初始化窗口高度。
    this.$nextTick(function () {
      this.initSwiperHeight()
      // 初始化第一页
      if (query && query.tabsCurrent) {
        this.tabsCurrent = Number(query.tabsCurrent)
        this.tabsClick({ index: Number(query.tabsCurrent) })
      } else {
        this.tabsClick(0)
      }
    })
  }
}
</script>
<style lang="scss" scoped>
.cooperate-info-panel {
  position: relative;

  .cooperate-info-bg {
    padding-top: 88rpx;
    height: 88rpx;
    background-size: cover;
    background-repeat: no-repeat;
    background: linear-gradient(0deg, #ffffff 0%, #c6e7fc 100%);
  }
  .components-panel {
    overflow: hidden;
  }
  .tabs-panel {
    .tabs-panel-item {
      position: relative;
      line-height: 91rpx;
      font-weight: 400;
      font-size: 32rpx;
      color: #333333;
      margin-right: 36rpx;
      &.active {
        font-weight: 600;
        font-size: 32rpx;
        color: #4378ff;
        &::after {
          content: '';
          position: absolute;
          left: 50%;
          bottom: 8rpx;
          transform: translateX(-50%);
          width: 40rpx;
          height: 6rpx;
          background: #4378ff;
          border-radius: 4rpx;
        }
      }
    }
  }
}
.tag-wrap {
  .tag-item {
    height: 50rpx;
    padding: 0 24rpx;
    border-radius: 30rpx;
    font-size: 24rpx;
    color: #333;
    position: relative;
    .badge {
      position: absolute;
      z-index: 10;
      right: -10rpx;
      top: -10rpx;
      height: 30rpx;
      line-height: 30rpx;
      min-width: 30rpx;
      text-align: center;
      background: #ff3141;
      color: #fff;
      font-size: 20rpx;
      border-radius: 15rpx;
    }
  }
  .active-tag {
    background: #c6e7fc;
    color: #4367ff !important;
    font-weight: 500;
  }
}

.bottom-btn-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 99;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
    }
  }
  .reject {
    color: #3278ff;
    background: #d2deff;
  }
}
.dialog-content {
  width: 545rpx;
  font-size: 28rpx;
  color: #666666;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
}
.popup-bottom-btn {
  width: 100%;
  border-top: 1rpx solid #eee;
  .button {
    width: calc(100% / 2);
    height: 120rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #333333;
    font-weight: bold;
  }
  .cancel {
    color: #333333;
    border-right: 1rpx solid #eee;
  }
  .confirm {
    color: #3278ff;
  }
}
</style>

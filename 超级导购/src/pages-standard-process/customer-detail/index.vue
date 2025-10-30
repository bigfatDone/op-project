<template>
  <view class="pages-standard-process__customer-detail op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false" :title="title"></sl-navbar>

    <ServiceOrderTab v-model="currentOrder" :list="serviceOrderList" center @change="onServiceOrderChange" />

    <!-- 内容部分 -->
    <view class="content op-height-100 op-flex" v-if="serviceNoInfo && selectedTab">
      <!-- 左边分类 -->
      <view class="content-left op-height-100" v-if="leftTabList.length">
        <scroll-view scroll-y="true" class="op-height-100">
          <view
            class="content-left-item op-flex-y-center"
            :class="{
              active: currentLeftTab === index,
              disabled: item.disabled
            }"
            v-for="(item, index) in leftTabList"
            :key="index"
            @click="clickLeftTab(item, index)"
          >
            <view :style="{ fontSize: calculateFontSize(item.name) }">{{ index + 1 }}.{{ item.workflowTaskName || item.name }}</view>
            <view class="active-left-line" v-if="currentLeftTab === index"></view>
          </view>
        </scroll-view>
      </view>
      <view class="content-right op-flex-1 op-height-100" :style="{ width: 'calc(100% - 210rpx)' }">
        <BaseInfo
          v-if="leftTabList[currentLeftTab].name === '客户信息'"
          :serviceNoInfo="serviceNoInfo"
          :serviceOrderInfo="selectedTab"
          ref="baseInfoRef"
          @telDecrypt="
            (tel) => {
              serviceNoInfo.tel = tel
            }
          "
        ></BaseInfo>
        <TaskInfo
          v-else
          :task="leftTabList[currentLeftTab]"
          :serviceOrderInfo="selectedTab"
          :serviceNoInfo="serviceNoInfo"
          :serviceType="query.serviceType"
        ></TaskInfo>
        <!-- query.serviceType = scope -->
      </view>
    </view>

    <AlterationBtn
      v-if="leftTabList[currentLeftTab].name !== '客户信息'"
      :orderId="orderId"
      :serviceId="serviceNoInfo.serviceId"
      :taskName="leftTabList[currentLeftTab].workflowTaskName"
      :source="leftTabList[currentLeftTab].standardTaskCode"
      :brand="selectedTab.brand"
      :category="selectedTab.category"
    ></AlterationBtn>

    <FinancialBtn
      v-if="collectionPermission && serviceNoInfo"
      :serviceId="serviceNoInfo.serviceId"
      :customerId="serviceNoInfo.customerId"
      :serviceType="query.serviceType"
    ></FinancialBtn>
  </view>
</template>

<script>
import { getQrCodeContent, isObject } from '@/utils/tools'
import { mapActions } from 'vuex'

import BaseInfo from './components/BaseInfo.vue'
import TaskInfo from './components/TaskInfo.vue'
import ServiceOrderTab from './components/serviceOrderTab.vue'
import AlterationBtn from './components/AlterationBtn.vue'
import FinancialBtn from './components/FinancialBtn.vue'

export default {
  components: { BaseInfo, TaskInfo, ServiceOrderTab, AlterationBtn, FinancialBtn },
  data() {
    return {
      pageLoaded: false,
      query: null,
      labelListChildren: [],
      // 菜单List 根据UC权限获取
      menuDataList: [],
      // 当前激活服务单排序（顶部ta）
      currentOrder: 0, // 默认第一个
      // 当前激活左边菜单
      currentLeftTab: 0,
      // leftTabList: [{ name: '客户信息' }, { name: '初尺' }, { name: '方案初稿' }],
      // 服务号详情
      serviceNoInfo: null,
      // 服务单列表
      serviceOrderList: [],
      orderId: '',
      title: '',
      // 收款权限
      collectionPermission: false
    }
  },
  computed: {
    selectedTab() {
      return this.serviceOrderList && this.serviceOrderList.length > 0 ? this.serviceOrderList[this.currentOrder] || null : null
    },
    /* title() {
      console.log('this.serviceNoInfo=', this.serviceNoInfo)
      return this.serviceNoInfo.name + this.serviceNoInfo.tel && this.serviceNoInfo.tel.slice(-4)
    }, */
    // 左边菜单
    leftTabList() {
      const infoTabs = [{ name: '客户信息', value: 'info' }]
      if (!this.serviceOrderList.length) {
        // 未加载完成时只显示客户信息
        return infoTabs
      }
      const order = this.serviceOrderList[this.currentOrder]
      const list = order.workflowTaskListList
      if (!list.length || !order.workflowTaskStatus) {
        // 未启动流程时只显示客户信息
        return infoTabs
      }
      const index = list.findIndex((x) => x.standardTaskCode === order.workflowTaskStatus)
      return [...infoTabs, ...list.map((x, i) => ({ ...x, disabled: index < i }))]
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '28rpx'
      if (str && str.length > 5) {
        fontSize = '26rpx'
      }
      if (str && str.length > 6) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    // 点击左侧tab时间
    clickLeftTab(item, index) {
      if (item.disabled || index === this.currentLeftTab) {
        return
      }
      this.currentLeftTab = index
    },
    // 获取服务号详情
    async getServiceNoInfo(serviceId) {
      if (!serviceId) {
        return {}
      }
      const { status, data } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId
      })
      if (!status) {
        return {}
      }
      this.serviceNoInfo = data
      this.title = this.serviceNoInfo.name + this.serviceNoInfo.tel.slice(-4)
    },
    // 获取服务单列表
    async getServiceOrders(customerId) {
      if (!customerId) {
        return []
      }
      const { status, data } = await this.$http('standardProcess/selectOrderNodeTask', { customerId })
      if (!status) {
        return []
      }
      this.serviceOrderList = data
      this.onServiceOrderChange()
    },
    // 获取收款权限
    async getCollectionPermission() {
      const serviceType = this.query?.serviceType || ''
      // scope 转换
      const scopeConfig = {
        self: 'mine',
        team: 'group',
        branch: 'underling'
      }
      // UC - 菜单 - MTDS - 客户模块 - 收款权限
      const curPermission = `/service/list-${scopeConfig[serviceType] || serviceType}/collection`
      const collectionPermission = await this.getListMenuByAccount({
        menuPermission: curPermission,
        treeFlag: false,
        filterRangeFlag: false
      })
      this.collectionPermission = !!collectionPermission.length
    },
    onServiceOrderChange() {
      this.currentLeftTab = 0
      const order = this.serviceOrderList[this.currentOrder]
      this.orderId = order.id
      const list = order.workflowTaskListList
      // yanshiFlag 演示标记，有此标记不自动切换到当前节点
      if (!list.length || !order.workflowTaskStatus || !!this.query.yanshiFlag) {
        return
      }
      this.currentLeftTab = list.findIndex((x) => x.standardTaskCode === order.workflowTaskStatus) + 1
    },
    async initData() {
      if (!this.query) {
        return
      }
      const { serviceId, customerId } = this.query
      if (!serviceId || !customerId) {
        return
      }
      await this.getCollectionPermission()
      await this.getServiceNoInfo(serviceId)
      await this.getServiceOrders(customerId)
      this.pageLoaded = true
    }
  },
  async onLoad(query) {
    if (query.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        query = { ...query, ...sceneData }
      }
    }
    this.query = query
    this.initData()
  },
  onShow() {
    if (this.pageLoaded) {
      this.initData()
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-standard-process__customer-detail {
  height: 100vh;
  box-sizing: border-box;
  .content {
    min-height: 0;
  }
  .content-left {
    width: 210rpx;
    // margin-right: 16rpx;
    background-color: #fff;
    border-radius: 0 16rpx 16rpx 0;
    overflow: hidden;
    .content-left-item {
      font-size: 28rpx;
      font-weight: 400;
      color: #333;
      height: 100rpx;
      line-height: 150%;
      text-align: left;
      padding: 0 5rpx 0 35rpx;
      &.active {
        background-color: #eff4ff;
        color: #4378ff;
        font-weight: 600;
        position: relative;
        .active-left-line {
          width: 8rpx;
          background-color: #4378ff;
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
        }
      }
      &.disabled {
        color: #999;
      }
    }
  }
}
</style>

<template>
  <div>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="op-flex op-flex-xy-center" style="height: 100rpx">
      <u-tabs ref="uTabs" :list="tabsList" :current="current" @change="tabsChange"></u-tabs>
    </div>
    <view id="scrollRect">
      <swiper :current="swiperCurrent" @animationfinish="animationfinish" :style="{ height: scrollViewHeight }">
        <swiper-item>
          <BaseInfo ref="baseinfo"></BaseInfo>
        </swiper-item>
        <swiper-item>
          <StandardInfo ref="standardInfo"></StandardInfo>
        </swiper-item>
        <swiper-item>
          <LogisticsProgress ref="logisticsProgress"></LogisticsProgress>
        </swiper-item>
        <swiper-item>
          <ProgressDetailed ref="progressDetailed"></ProgressDetailed>
        </swiper-item>
      </swiper>
    </view>
  </div>
</template>
<script>
import { scrollTo } from '@/utils/uniapi'
import BaseInfo from './components/BaseInfo.vue'
import StandardInfo from './components/StandardInfo.vue'
import LogisticsProgress from './components/LogisticsProgress.vue'
import ProgressDetailed from './components/ProgressDetailed.vue'
export default {
  components: { BaseInfo, StandardInfo, LogisticsProgress, ProgressDetailed },
  data() {
    return {
      tabsList: [
        { name: '基础信息', refName: 'baseinfo', isLoad: false },
        { name: '标准品信息', refName: 'standardInfo', isLoad: false },
        { name: '物流进度', refName: 'logisticsProgress', isLoad: false },
        { name: '进度明细', refName: 'progressDetailed', isLoad: false }
      ],
      current: 0,
      swiperCurrent: 0,
      orderId: '',
      orderData: {},
      params: {
        scope: '',
        brand: [],
        category: [],
        orderStatus: [],
        beginCreateDt: '',
        endCreateDt: '',
        no: '',
        pageNo: 1,
        pageSize: 10
      },
      scrollTopHeight: 0 // 滚动列表距离页面顶部距离
    }
  },
  computed: {
    scrollViewHeight() {
      return `calc(100vh - ${this.scrollTopHeight}px)`
    }
  },
  methods: {
    tabsChange(e) {
      this.swiperCurrent = e.index
      scrollTo(0, 1)
    },
    animationfinish(e) {
      const current = e.detail.current
      this.swiperCurrent = current
      this.current = current
      this.setTabsLoad()
    },
    setTabsLoad() {
      if (!this.tabsList[this.current].isLoad) {
        this.$refs[this.tabsList[this.current].refName].initStart(this.orderId)
        this.$set(this.tabsList[this.current], 'isLoad', true)
      }
    },
    async getScrollTop() {
      const scrollRect = await this.$u.getRect('#scrollRect')
      this.scrollTopHeight = scrollRect.top
    }
  },
  async onLoad(query) {
    await this.getScrollTop()
    this.orderId = query.id
    this.$nextTick(function () {
      this.setTabsLoad()
    })
  }
}
</script>

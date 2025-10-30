<template>
  <view class="msg-notice">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="msg-notice-tab op-flex op-bg-fff op-p-t-30 op-p-b-30">
      <view class="op-flex-1 op-flex-xy-center op-p-b-5" v-for="(item, index) in tabsList" :key="index" @click="changeTab(index)">
        <view :class="currentTabIndex === index ? 'msg-notice-tab-active' : ''">{{ item.tabName }}</view>
      </view>
    </view>
    <view id="scrollRect"></view>
    <view class="msg-notice-component">
      <view v-show="currentTabIndex === 0">
        <ObsolescenceReminder :topHeight="scrollTopHeight" ref="list0"></ObsolescenceReminder>
      </view>
      <view v-show="currentTabIndex === 1">
        <ObsolescenceProduct :topHeight="scrollTopHeight" ref="list1"></ObsolescenceProduct>
      </view>
    </view>
  </view>
</template>

<script>
import ObsolescenceReminder from './obsolescence-reminder/index.vue'
import ObsolescenceProduct from './obsolescence-product/index.vue'
export default {
  components: { ObsolescenceReminder, ObsolescenceProduct },
  data() {
    return {
      scrollTopHeight: 0,
      loading: 'loadmore',
      currentTabIndex: 0,
      tabsList: [
        {
          type: 'reminder',
          component: 'ObsolescenceReminder',
          tabName: '淘汰通知'
        },
        {
          type: 'product',
          component: 'ObsolescenceProduct',
          tabName: '淘汰产品'
        }
      ]
    }
  },
  methods: {
    initStart() {
      this.$refs['list' + this.currentTabIndex].initStart()
    },
    changeTab(index) {
      this.currentTabIndex = index
      this.initStart()
    },
    initHeight() {
      this.$nextTick(async () => {
        // 获取内容实际高度
        const scrollEle = await this.$u.getRect('#scrollRect')
        this.scrollTopHeight = scrollEle?.top || 0
      })
    }
  },
  async onLoad() {
    await this.initHeight()
    this.$refs['list' + this.currentTabIndex].initStart()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    const _ref = this.$refs['list' + this.currentTabIndex]
    _ref && (await _ref.initStart())
    uni.stopPullDownRefresh()
  }
}
</script>

<style lang="scss" scoped>
.msg-notice {
  &-tab {
    font-weight: 500;
    &-active {
      color: #2a68c9;
      transition-duration: 0.5s;
    }
  }
}
</style>

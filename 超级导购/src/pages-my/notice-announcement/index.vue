<template>
  <view class="msg-notice">
    <view class="msg-notice-tab op-flex op-bg-fff op-p-t-30 op-p-b-30">
      <view class="op-flex-1 op-flex-xy-center op-p-b-5" v-for="(item, index) in tabsList" :key="index" @click="changeTab(index)">
        <view :class="currentTabIndex === index ? 'msg-notice-tab-active' : ''">{{ item.tabName }}</view>
      </view>
    </view>
    <view class="msg-notice-component">
      <view v-show="currentTabIndex === 0">
        <MsgReminderList ref="list0"></MsgReminderList>
      </view>
      <view v-show="currentTabIndex === 1">
        <AnnouncementList ref="list1"></AnnouncementList>
      </view>
    </view>
    <sl-b-charging-mask v-if="currentTabIndex === 0" top="102rpx"></sl-b-charging-mask>
  </view>
</template>

<script>
import MsgReminderList from './msg-reminder/index.vue'
import AnnouncementList from './announcement-list/index.vue'
export default {
  components: { MsgReminderList, AnnouncementList },
  data() {
    return {
      loading: 'loadmore',
      currentTabIndex: 0,
      tabsList: [
        {
          type: 'msg',
          component: 'MsgReminderList',
          tabName: '消息提醒'
        },
        {
          type: 'announcement',
          component: 'AnnouncementList',
          tabName: '通知公告'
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
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.currentTabIndex = query?.tabIndex ? Number(query.tabIndex) : 0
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
    /* position: fixed;
    top: 0;
    left: 0; */
    &-active {
      color: #2a68c9;
      transition-duration: 0.5s;
    }
  }
}
</style>

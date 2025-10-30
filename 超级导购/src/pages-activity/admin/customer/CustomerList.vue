<template>
  <div>
    <sl-navbar :showSearchBtn="false" :autoBack="false" @customBack="customBack"></sl-navbar>
    <div class="main" v-if="statistic">
      <div class="activity-name">
        <img :src="imgList[0]" />
        {{ activityName }}
      </div>
      <div class="tab-list">
        <div
          class="tab"
          v-for="(item, index) in tabList"
          :key="index"
          :class="{ active: currentTab === item.index }"
          @click="clickTab(item, item.index)"
        >
          <div class="circle">
            {{ statistic[item.field] || 0 }}
          </div>
          <div class="tab-name">{{ item.name }}</div>
        </div>
      </div>
      <VisitorList v-if="currentTab === 0" :statistic="statistic" ref="VisitorList"></VisitorList>
      <SignUpList
        v-else-if="currentTab === 1"
        :statistic="statistic"
        :activityWay="activityWay"
        :activeAction="activeAction"
        ref="SignUpList"
        :customerUserAccountId="customerUserAccountId"
      ></SignUpList>
      <OnlineBringOrderList
        v-else-if="currentTab === 3"
        :activityWay="activityWay"
        :activeAction="activeAction"
        :customerUserAccountId="customerUserAccountId"
        ref="OnlineBringOrderList"
      ></OnlineBringOrderList>
    </div>
    <DragBall
      v-if="isShowDataExport"
      :x="dragBallX"
      :y="300"
      height="120rpx"
      width="100rpx"
      :radius="false"
      imgMode="aspectFit"
      :image="imgList[1]"
      @click="toDataExport"
    ></DragBall>
  </div>
</template>

<script>
import VisitorList from './components/VisitorList'
import SignUpList from './components/SignUpList'
import OnlineBringOrderList from './components/OnlineBringOrderList'
import CustomerMixin from '../../static/CustomerMixin'
// import EntryMixin from '@/mixins/EntryMixin'
import DragBall from '@/pages-activity/components/DragBall'

import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { getActivityAndUserInfo, getToolPermission, getUserInfo } from '@/pages-activity/static/index'

export default {
  components: {
    VisitorList,
    SignUpList,
    OnlineBringOrderList,
    DragBall
  },
  mixins: [CustomerMixin],
  data() {
    return {
      statistic: null,
      query: null,
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/activity-icon.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/data-export.png', 750, true)
      ],
      customerUserAccountId: '',
      tabList: [
        {
          name: '活动访客',
          field: 'browseCount',
          index: 0
        },
        {
          name: '报名客户',
          field: 'singUpCount',
          index: 1
        },
        // {
        //   name: '新客报备'
        //   index: 2,
        // },
        {
          name: '线上带单',
          field: 'takeGuestsCount',
          index: 3
        }
      ],
      currentTab: 0,
      activeAction: [],
      activityWay: [],
      dragBallX: 300
    }
  },
  async onLoad(query) {
    this.query = query
    const activityId = query.aid || query.activityId || query.id
    if (activityId) {
      await getUserInfo()
      await getActivityAndUserInfo(activityId)
    }
    this.$store.commit('setCustomerListFirstLoad', true)
    this.currentTab = query.currentTab ? parseInt(query.currentTab) : 0
    this.customerUserAccountId = query.cid
    this.getActiveAction(query.activeAction)
    this.initStart()
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo']),
    activityName() {
      return this.activityInfo && this.activityInfo.name
    },
    isShowDataExport() {
      return getToolPermission(this.activityInfo, this.activityUser, 'exportData')
    }
  },
  created() {
    wx.getSystemInfo({
      success: (res) => {
        if (res.windowWidth < 375) {
          this.dragBallX = 250
        }
      }
    })
  },
  // 下拉刷新
  async onPullDownRefresh() {
    this.initStart()
    if (this.currentTab === 0) {
      this.$refs.VisitorList && (await this.$refs.VisitorList.refresh())
    } else if (this.currentTab === 1) {
      this.$refs.SignUpList && (await this.$refs.SignUpList.refresh())
    } else if (this.currentTab === 2) {
      this.$refs.NewCustomerList && (await this.$refs.NewCustomerList.refresh())
    } else if (this.currentTab === 3) {
      this.$refs.OnlineBringOrderList && (await this.$refs.OnlineBringOrderList.refresh())
    }
    uni.stopPullDownRefresh()
  },
  // 上推加载
  async onReachBottom() {
    if (this.currentTab === 0) {
      await this.$refs.VisitorList.onReachBottomFetch()
    } else if (this.currentTab === 1) {
      await this.$refs.SignUpList.onReachBottomFetch()
    } else if (this.currentTab === 2) {
      await this.$refs.NewCustomerList.onReachBottomFetch()
    } else if (this.currentTab === 3) {
      await this.$refs.OnlineBringOrderList.onReachBottomFetch()
    }
  },
  methods: {
    initStart() {
      this.getCustomerStatistics()
      this.getActivityWayList()
    },
    getActiveAction(activeAction) {
      if (!activeAction) {
        return
      }
      const activeActionList = activeAction.split(',')
      this.actionList.forEach((item) => {
        const find = item.list.find((list) => activeActionList.includes(list.name))
        if (find) {
          return this.activeAction.push(find)
        }
      })
    },
    async getCustomerStatistics() {
      const { status, data, message } = await this.$http('activity/getStatistics', {
        userAccountId: this.activityUser.userActivityAccount.id,
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.statistic = data
    },
    clickTab(item, index) {
      this.currentTab = index
    },
    async getActivityWayList() {
      const { status, data } = await this.$http('activity/customer/getActivityWayList', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        return
      }
      this.activityWay = data
    },
    toDataExport() {
      this.$jumpTo({ name: 'activity-admin-dataExport' })
    }
  }
}
</script>
<style>
page {
  background: #f2f3f5;
}
</style>
<style scoped lang="scss">
.activity-name {
  padding: 19rpx 30rpx 25rpx 30rpx;
  font-size: 30rpx;
  font-weight: bold;
  display: flex;
  align-items: center;
  > img {
    width: 37rpx;
    height: 35rpx;
    margin-right: 14rpx;
  }
}
.tab-list {
  display: flex;
  margin-bottom: 35rpx;
  margin-left: 30rpx;
  margin-right: 30rpx;
  .tab.active {
    background: linear-gradient(90deg, #ec4a44, #faa33f);
    .circle {
      background: #ffffff;
      color: #ec4b44;
    }
    .tab-name {
      color: #ffffff;
    }
  }
  .tab {
    flex: 1;
    margin-right: 12rpx;
    background: #ffffff;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    border-radius: 16rpx;
    padding-top: 19rpx;
    padding-bottom: 17rpx;
    .circle {
      width: 86rpx;
      height: 85rpx;
      background: linear-gradient(-90deg, #f2e7da, #fbf4ea);
      box-shadow: 0px 5rpx 16rpx 0px rgba(178, 155, 124, 0.35);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #937650;
      font-size: 30rpx;
      margin-bottom: 17rpx;
    }
    .tab-name {
      font-size: 26rpx;
      color: #6a6a6a;
    }
  }
  .tab:last-child {
    margin-right: 0;
  }
}
</style>

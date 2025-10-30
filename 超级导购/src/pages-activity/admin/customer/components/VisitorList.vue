<template>
  <div>
    <FilterBar ref="filterBar" :type-list="typeList" :isShowAction="false" @customerTypeChange="customerTypeChange"></FilterBar>
    <CachetTab :statistics="statistics" @onClick="onClickTab" :tab-list="tabList"></CachetTab>
    <div class="card-list">
      <List :loading="loading">
        <div class="card" v-for="(item, index) in list" :key="index">
          <u-avatar :src="item.businessUserAchievementUserInfoVO.wechatImage" :size="80"></u-avatar>
          <div class="right">
            <div class="name">
              {{ item.businessUserAchievementUserInfoVO.userNickname || item.businessUserAchievementUserInfoVO.userName || '游客' }}
            </div>
            <div class="cell">
              <span class="circle orange"></span>
              <span>最近访问时间：{{ item.actionTime }}</span>
            </div>
            <div class="cell" v-if="item.businessUserAchievementUserInfoVO.belongCustomerUserNickname">
              <span class="circle green"></span>
              <span>浏览来源：{{ item.businessUserAchievementUserInfoVO.belongCustomerUserNickname }}</span>
            </div>
          </div>
        </div>
      </List>
    </div>
  </div>
</template>

<script>
import FilterBar from './FilterBar'
import CachetTab from './CachetTab'
import List from './List'
import ListMixin from '../../../static/ListMixin'
import CustomerMixin from '../../../static/CustomerMixin'
import { deepClone } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  name: 'VisitorList',
  components: {
    FilterBar,
    CachetTab,
    List
  },
  mixins: [ListMixin, CustomerMixin],
  props: {
    statistic: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      currentTab: 0,
      tabList: [
        {
          name: '全部',
          field: 'browseCount'
        },
        {
          name: '个人引流',
          field: 'browseSelfCount'
        },
        {
          name: '裂变引流',
          field: 'browseFissionCount'
        }
      ],
      typeList: [
        {
          name: '全部访客',
          value: 3
        },
        {
          name: '商场访客',
          value: 2
        },
        {
          name: '门店访客',
          value: 1
        },
        {
          name: '个人访客',
          value: 0
        }
      ],
      customerType: 3,
      statistics: null
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo'])
  },
  created() {
    this.customerType = this.typeList[0].value
    this.statistics = deepClone(this.statistic)
    this.getList()
  },
  methods: {
    getListRequest(currentTab) {
      const params = {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id,
        filterType: this.customerType,
        drainageType: null,
        pageNo: this.pageNo || 1,
        pageSize: this.pageSize || 10
      }
      if (currentTab) {
        params.drainageType = currentTab === 1 ? 0 : 1
      }
      return this.$http('activity/customer/getBrowseCustomerList', params)
    },
    async getList() {
      this.loading = 'loading'
      const { status, data, message } = await this.getListRequest(this.currentTab)
      if (!status) {
        message && this.$Toast(message)
        this.isError = true
        this.pageNo--
        return
      }
      this.list = this.list.concat(data.records)
      this.setListData(data) // listMixin里的方法
      this.refreshStatistics() // customerMixin里的方法
    },
    onClickTab(item, index) {
      this.currentTab = index
      this.refresh()
    },
    // 上推加载
    async onReachBottomFetch() {
      if (this.loading === 'nomore') {
        return
      }
      this.pageNo++
      await this.getList()
    },
    customerTypeChange(type) {
      this.customerType = type
      this.refresh()
      this.updateStatistics()
    },
    updateStatistics() {
      this.tabList.forEach(async (tabItem, tabIndex) => {
        if (tabIndex !== this.currentTab) {
          const { status, data } = await this.getListRequest(tabIndex)
          if (!status) {
            return
          }
          this.statistics[tabItem.field] = data.total
        }
      })
    }
  }
}
</script>

<style scoped lang="scss">
.card-list {
  padding: 0 30rpx;
}
.card {
  background: #ffffff;
  margin-bottom: 17rpx;
  display: flex;
  padding: 30rpx 48rpx;
  border-radius: 16rpx;
  .right {
    margin-left: 24rpx;
  }
  .name {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 16rpx;
  }
  .cell {
    font-size: 25rpx;
    color: #6b6b6b;
    display: flex;
    align-items: center;
    margin-bottom: 6rpx;
    .circle {
      width: 10rpx;
      height: 10rpx;
      border-radius: 50%;
      display: inline-block;
      margin-right: 10rpx;
    }
    .orange {
      background: #f49712;
    }
    .green {
      background: #2ec171;
    }
  }
}
</style>

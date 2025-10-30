<template>
  <div>
    <sl-search v-model="keyword" placeholder="输入客户姓名/客户电话" bgColor="#fff" height="66rpx" @onSearch="search"></sl-search>
    <FilterBar
      ref="filterBar"
      :type-list="typeList"
      :action-list="actionList"
      :activeAction="activeAction"
      @customerTypeChange="customerTypeChange"
      @actionChange="actionChange"
    ></FilterBar>
    <CachetTab :currentTab="currentTab" :statistics="statistics" @onClick="onClickTab" :tab-list="tabList"></CachetTab>
    <div class="list">
      <List :loading="loading">
        <CustomerCard
          v-for="(item, index) in list"
          :key="index"
          :item="item"
          @clickDetail="goDetail"
          @telDecrypt="handleTelDecrypt($event, item)"
        ></CustomerCard>
      </List>
    </div>
  </div>
</template>

<script>
import CachetTab from './CachetTab'
import FilterBar from './FilterBar'
import CustomerCard from './CustomerCard'
import List from './List'
import ListMixin from '../../../static/ListMixin'
import CustomerMixin from '../../../static/CustomerMixin'
import { mapGetters } from 'vuex'
import { deepClone } from '@/utils/tools'
export default {
  name: 'SignUpList',
  components: {
    CachetTab,
    FilterBar,
    CustomerCard,
    List
  },
  mixins: [ListMixin, CustomerMixin],
  props: {
    statistic: {
      type: Object,
      default: () => {}
    },
    activeAction: {
      type: Array,
      default: () => []
    },
    activityWay: {
      type: Array,
      default: () => []
    },
    customerUserAccountId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      tabList: [
        {
          name: '个人+裂变',
          field: 'singUpCount'
        },
        {
          name: '个人引流',
          field: 'singUpSelfCount'
        },
        {
          name: '裂变引流',
          field: 'singUpFissionCount'
        }
      ],
      selectedAction: [],
      currentTab: 0,
      customerType: 3,
      statistics: null,
      keyword: ''
    }
  },
  computed: {
    ...mapGetters(['activityUser', 'activityInfo', 'customerListFirstLoad'])
  },
  watch: {
    selectedAction(val) {
      if (val.length) {
        this.$refs.filterBar.highlight(1)
      }
    }
  },
  async created() {
    this.selectedAction = this.activeAction
    this.statistics = deepClone(this.statistic)
    this.initTypeListByPermission('signUpList')
    this.initActionList()
    this.customerType = this.typeList[0].value
    await this.getList()
    this.updateStatistics()
    if (this.customerUserAccountId && this.customerListFirstLoad) {
      this.$store.commit('setCustomerListFirstLoad', false)
      const { status, data, message } = await this.getListRequest(this.currentTab, this.customerUserAccountId)
      if (!status) {
        return message && this.$Toast(message)
      }
      this.getActionTagList(data.records)
      const customer = data.records && data.records.length ? data.records[0] : null
      if (customer) {
        this.goDetail(customer)
      }
    }
  },
  methods: {
    handleTelDecrypt(tel, item) {
      item.businessUserAchievementUserInfoVO.userMobile = tel
    },
    search() {
      this.currentTab = 0
      // 搜索时，行为筛选要为空
      this.selectedAction = []
      this.$refs.filterBar.reset()
      this.refresh()
      this.updateStatistics()
    },
    customerTypeChange(type) {
      this.customerType = type
      this.refresh()
      this.updateStatistics()
    },
    actionChange(selectedAction) {
      this.selectedAction = selectedAction
      this.refresh()
      this.updateStatistics()
    },
    goDetail(item) {
      this.$store.commit('setActivityCustomerInfo', item)
      this.$jumpTo({
        name: 'activity-admin-customerDetail',
        params: {}
      })
    },
    getActionParams() {
      const actions = JSON.parse(JSON.stringify(this.actionsObject))
      this.selectedAction.forEach((item) => {
        if (actions[item.field] === null) {
          actions[item.field] = item.value
        } else {
          actions[item.field] = null
        }
      })
      return actions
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
      this.getActionTagList(data.records) // customerMixin里的方法
      this.list = this.list.concat(data.records)
      this.setListData(data) // listMixin里的方法
      this.refreshStatistics() // customerMixin里的方法
    },
    getListRequest(index, customerUserAccountId = null) {
      const api = index ? 'getSingUp' : 'getAllSingUp'
      const params = {
        customerUserAccountId,
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id,
        filterType: this.customerType,
        businessUserAchievementUserBrandCategoryTagVO: this.getActionParams(),
        pageNo: this.pageNo || 1,
        pageSize: this.pageSize || 10,
        keyword: this.keyword
      }
      if (index) {
        params.drainageType = index === 1 ? 0 : 1
      }
      return this.$http(`activity/customer/${api}`, params)
    },
    onClickTab(item, index) {
      this.currentTab = index
      this.refresh()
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
    },
    // 上推加载
    async onReachBottomFetch() {
      if (this.loading === 'nomore') {
        return
      }
      this.pageNo++
      await this.getList()
    }
  }
}
</script>

<style scoped lang="scss">
.list {
  padding: 0 30rpx;
}
</style>

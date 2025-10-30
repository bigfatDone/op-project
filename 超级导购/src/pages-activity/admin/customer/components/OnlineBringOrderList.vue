<template>
  <div>
    <FilterBar
      ref="filterBar"
      :activeAction="activeAction"
      :type-list="typeList"
      :action-list="actionList"
      @customerTypeChange="customerTypeChange"
      @actionChange="actionChange"
    ></FilterBar>
    <div class="list">
      <List :loading="loading">
        <customerCard
          :is-online="true"
          v-for="(item, index) in list"
          :key="index"
          :item="item"
          @clickDetail="goDetail"
          @telDecrypt="handleTelDecrypt($event, item)"
        ></customerCard>
      </List>
    </div>
  </div>
</template>

<script>
import FilterBar from './FilterBar'
import customerCard from './CustomerCard'
import List from './List'
import ListMixin from '../../../static/ListMixin'
import CustomerMixin from '../../../static/CustomerMixin'
import { mapGetters } from 'vuex'
export default {
  name: 'OnlineBringOrderList',
  components: {
    FilterBar,
    customerCard,
    List
  },
  mixins: [ListMixin, CustomerMixin],
  props: {
    activityWay: {
      type: Array,
      default: () => []
    },
    activeAction: {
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
      customerType: 3,
      selectedAction: []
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
    this.initTypeListByPermission('onlineBringOrderList')
    this.initActionList()
    this.customerType = this.typeList[0].value
    await this.getList()
    if (this.customerUserAccountId && this.customerListFirstLoad) {
      this.$store.commit('setCustomerListFirstLoad', false)
      const { data } = await this.getListRequest(this.customerUserAccountId)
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
    customerTypeChange(type) {
      this.customerType = type
      this.refresh()
    },
    actionChange(selectedAction) {
      this.selectedAction = selectedAction
      this.refresh()
    },
    goDetail(item) {
      this.$store.commit('setActivityCustomerInfo', item)
      this.$jumpTo({
        name: 'activity-admin-customerDetail',
        params: { isOnline: true }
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
    async getListRequest(customerUserAccountId = null) {
      const params = {
        customerUserAccountId,
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id,
        filterType: this.customerType,
        businessUserAchievementUserBrandCategoryTagVO: this.getActionParams(),
        pageNo: this.pageNo || 1,
        pageSize: this.pageSize || 10
      }
      return this.$http('activity/customer/getTakeCustomerList', params)
    },
    async getList() {
      this.loading = 'loading'
      const { status, data, message } = await this.getListRequest()
      if (!status) {
        message && this.$Toast(message)
        this.isError = true
        this.pageNo--
        return
      }
      this.getActionTagList(data.records) // customerMixin里的方法
      this.list = this.list.concat(data.records)
      this.setListData(data)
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

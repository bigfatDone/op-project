<template>
  <!-- <sl-navbar :showSearchBtn="false"></sl-navbar> -->
  <sl-scroll-page :loading="loading" :list="listData" :total="total" :scroll-y="true" @reachBottom="reachBottom">
    <template #head>
      <sl-u-tabs
        :list="tabs"
        :inactiveStyle="{ fontSize: '30rpx' }"
        :activeStyle="{ fontSize: '32rpx', color: '#1677FF' }"
        lineColor="#1677FF"
        @click="changeTab"
      ></sl-u-tabs>
    </template>
    <template #content>
      <view class="list-container">
        <u-checkbox-group v-if="isAdmin" v-model="checkedList" placement="column">
          <view class="list-item" v-for="(item, index) in listData" :key="index">
            <view class="checkbox-cell op-p-lg op-flex op-bg-fff">
              <u-checkbox
                :name="item.id"
                :labelSize="0"
                activeColor="#3D7FFF"
                labelColor="white"
                :iconSize="10"
                shape="circle"
              ></u-checkbox>
              <view class="op-m-l-base op-flex-1">
                <OrderItem
                  :type="tabs[tabIndex].type"
                  :detail="item"
                  @grabbing="handleGrabbing(item, index)"
                  @toDetail="toDetail(item)"
                ></OrderItem>
              </view>
            </view>
          </view>
        </u-checkbox-group>
        <!-- 如果不需要Checkbox，直接展示内容 -->
        <view v-else>
          <view v-for="(item, index) in listData" :key="index" class="list-item">
            <view class="no-checkbox-cell op-p-lg op-bg-fff">
              <OrderItem
                :type="tabs[tabIndex].type"
                :detail="item"
                @grabbing="handleGrabbing(item, index)"
                @toDetail="toDetail(item)"
              ></OrderItem>
            </view>
          </view>
        </view>
      </view>
    </template>
    <template #foot>
      <view v-if="isAdmin" class="op-flex op-flex-between op-p-lg op-bg-fff">
        <u-checkbox label="全选" activeColor="#3D7FFF" :iconSize="10" shape="circle" @change="selectAll"></u-checkbox>
        <u-button
          v-if="tabs[tabIndex].type === 'overtime'"
          type="error"
          shape="circle"
          :custom-style="{
            margin: 'unset',
            width: '260rpx',
            height: '100rpx',
            fontSize: '36rpx'
          }"
          @click="handleInvalid"
        >
          失效
        </u-button>
        <u-button
          type="primary"
          shape="circle"
          :custom-style="{
            margin: 'unset',
            width: '260rpx',
            height: '100rpx',
            fontSize: '36rpx',
            background: '#4378FF'
          }"
          @click="toSelectPerson"
        >
          分配客户
        </u-button>
      </view>
    </template>
  </sl-scroll-page>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'

import { Confirm } from '@/utils/dialog'
import OrderItem from './components/OrderItem'

const tabsData = [
  { originName: '抢单池', name: '抢单池', role: 'normal', type: 'gaining' },
  { originName: '已抢单', name: '已抢单', role: 'normal', type: 'gained' },
  { originName: '超时抢单池', name: '超时抢单池', role: 'admin', type: 'overtime' }
]
export default {
  components: {
    OrderItem
  },
  data() {
    return {
      tabs: [],
      tabIndex: 0,
      pageNo: 1,
      pageSize: 10,
      listData: [],
      total: 0,
      loading: 'loading',
      checkedList: [],
      pageQuery: {},
      isAdmin: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref', 'customerInfo'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'checkUserMenuToPost', 'getListMenuByAccount']),
    async getPermission(type) {
      const typeMap = {
        gaining: 'sale-tool-frontend/grabbing-orders-gaining',
        overtime: 'sale-tool-frontend/grabbing-orders-overtime'
      }
      const { data } = await this.$http('common/ucMenuList', {
        menuPermission: typeMap[type]
      })
      return !!(data && data.length)
    },
    async getTabs() {
      const [hasGainingPermission, hasOvertimePermission] = await Promise.all([
        this.getPermission('gaining'),
        this.getPermission('overtime')
      ])
      if (hasGainingPermission && hasOvertimePermission) {
        this.tabs = tabsData
      } else if (hasGainingPermission) {
        this.tabs = tabsData.filter((item) => {
          return item.role === 'normal'
        })
      } else if (hasOvertimePermission) {
        this.tabs = tabsData.filter((item) => {
          return item.role === 'admin'
        })
      }
    },
    changeTab(event) {
      this.pageNo = 1
      this.tabIndex = event.index
      this.isAdmin = event.role === 'admin'
      this.listData = []
      this.getList()
      this.getStatistics()
    },
    // 获取数量统计数据
    async getStatistics() {
      const { status, data } = await this.$http('customer/poolStatistics', {})
      if (status) {
        this.tabs.map((item) => {
          item.name = `${item.originName}(${data[`${item.type}Count`] || 0})`
        })
      }
    },
    async getList() {
      this.loading = 'loading'
      const { status, data } = await this.$http('customer/getPoolPage', {
        searchType: this.tabs[this.tabIndex].type,
        orgId: this.userInfo.orgId,
        departmentId: this.userInfo.orgId,
        salesmanId: this.userInfo.id,
        pageNo: this.pageNo,
        pageSize: this.pageSize
      })
      this.loading = 'success'
      if (status) {
        this.listData = this.pageNo === 1 ? data.records : this.listData.concat(data.records)
        this.total = data.total
      }
    },
    refresh() {
      this.pageNo = 1
      this.getStatistics()
      this.getList()
    },
    reachBottom() {
      if (this.total > this.listData.length) {
        this.pageNo += 1
        this.getList()
      }
    },
    // 抢单
    async handleGrabbing(item, index) {
      const { status, message } = await this.$http('customer/poolGain', {
        id: item.id,
        salesmanId: this.userInfo.id
      })
      if (status) {
        Confirm({
          title: '抢单成功',
          content: '客户信息可见【客户】列表',
          confirmText: '前往查看',
          cancelText: '好的',
          confirm: async () => {
            this.toDetail(item)
          }
        })
        this.listData.splice(index, 1)
        this.getStatistics()
      } else {
        this.$Toast(message)
      }
    },
    // 失效
    handleInvalid() {
      if (!this.checkedList.length) {
        this.$Toast('请选择需要失效的客户')
        return
      }
      const ids = this.checkedList
      Confirm({
        title: '温馨提示',
        content: `确认失效所选客户吗`,
        confirmText: '确认',
        cancelText: '取消',
        confirm: async () => {
          const { status, message } = await this.$http('customer/poolInvalid', {
            ids
          })
          if (status) {
            this.$Toast('失效成功')
            ids.forEach((id) => {
              const index = this.listData.findIndex((item) => item.id === id)
              if (index !== -1) {
                this.listData.splice(index, 1)
              }
            })
            this.checkedList = []
          } else {
            this.$Toast(message)
          }
        }
      })
    },
    selectAll(value) {
      this.checkedList = value ? this.listData.map((item) => item.id) : []
    },
    // 分配客户
    async toSelectPerson() {
      if (!this.checkedList.length) {
        this.$Toast('请选择需要分配的客户')
        return
      }
      const params = {
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择人员',
        multiple: ''
      }
      this.$jumpTo({ name: 'choose-member', params })
      uni.$on('CHOOSE_MEMBER_CALLBACK', async (userList) => {
        uni.$off('CHOOSE_MEMBER_CALLBACK')
        if (userList.length) {
          const user = userList[0]
          const { status, message } = await this.$http('customer/poolAssign', {
            ids: this.checkedList,
            salesmanId: user.id
          })
          if (status) {
            this.$Toast('分配成功')
            this.refresh()
          } else {
            this.$Toast(message)
          }
        }
      })
    },
    // 查看详情
    toDetail(item) {
      this.$jumpTo({
        name: 'customer-info',
        params: {
          customerId: item.customerId,
          serviceId: item.serviceId,
          serviceType: 'self'
        }
      })
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    await this.getTabs()
    if (this.tabs.length) {
      this.changeTab({ ...this.tabs[0], index: 0 })
    } else {
      this.loading = 'success'
    }
  },
  async onPullDownRefresh() {
    await this.refresh()
    uni.stopPullDownRefresh()
  }
}
</script>
<style lang="scss" scoped>
.list-container {
  .list-item {
    padding: 20rpx 20rpx 0;
    .checkbox-cell,
    .no-checkbox-cell {
      width: 100%;
      border-radius: 10rpx;
      box-sizing: border-box;
    }
  }
}
</style>

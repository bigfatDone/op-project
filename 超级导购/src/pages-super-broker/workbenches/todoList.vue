<template>
  <view class="op-height-100vh op-flex-column">
    <view class="page-head">
      <!-- 搜索 -->
      <view class="search-box">
        <sl-search
          @onSearch="handleSearch"
          placeholder="客户名/客户手机号/合作人"
          v-model="params.searchKeyword"
          clearabled
          bgColor="#FFFFFF"
          padding="24rpx 24rpx 24rpx 24rpx"
        ></sl-search>
      </view>
    </view>
    <view class="page-content op-flex-1 op-p-x-lg">
      <scroll-view
        v-if="dataList.length"
        id="scrollContent"
        class="scroll-content"
        :scroll-top="scrollTop"
        :style="scrollContentStyle"
        scroll-y
        @scrolltolower="reachBottom"
      >
        <view
          class="todo-list op-flex op-flex-column op-p-lg"
          v-for="(item, index) in dataList"
          :key="index"
          :class="{ 'op-m-b-base': index !== dataList.length - 1 }"
        >
          <view class="todo-title op-flex-row op-flex-y-center op-p-b-lg">
            <view class="todo-dot" v-if="!item.isRead"></view>
            <view class="todo-title-text">
              {{ item.todoName }}
            </view>
          </view>
          <view class="todo-content op-flex-row op-flex-y-center op-flex-between">
            <view class="todo-content-info op-flex-column">
              <view class="op-flex-row op-p-b-sm" v-if="item.todoType === 'REPORT_CUSTOMER_TO_BE_CONFIRMED'">
                客户：
                <view class="op-p-l-sm">{{ item.customerName || '无' }}</view>
                <view class="op-p-l-sm">{{ item.customerTel }}</view>
              </view>
              <view class="op-flex-row op-p-b-sm" v-else>
                合作人：
                <view class="op-p-l-sm">{{ item.cooperatorName || '无' }}</view>
              </view>
              <view>{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm:ss') }}</view>
            </view>
            <view class="todo-btn op-flex op-flex-xy-center" @click="handleToDetail(item, index)">
              <view class="todo-btn-text">去查看</view>
            </view>
          </view>
        </view>
      </scroll-view>
      <view style="padding-bottom: 1rpx">
        <u-loadmore
          v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && dataList.length)"
          :status="loadingStatus"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </view>
    <u-safe-bottom></u-safe-bottom>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { DEFAULT_HEAD } from '@/utils/_var'
import { formatDate, objectToStyle } from '@/utils/tools'

export default {
  data() {
    return {
      query: {},
      defaultHead: DEFAULT_HEAD,
      scrollTop: 0,
      scrollContentStyle: 'height: calc(100vh - 80px)',
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      params: { searchKeyword: '', orderDescs: [], pageNo: 1, pageSize: 20 },
      dataList: [],
      total: 0,
      // 待办类型
      todoTypeMap: {
        CUSTOMER_SETTLE_APPLY_WAIT_CONFIRM: '您有一条结算申请待确认',
        CUSTOMER_WAIT_CONFIRM: '您有一个报备客户待确认',
        COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED: '您有一个合作取消待确认'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    formatDate: formatDate,
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/getBrokerTodoPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '待办列表获取失败')
          return
        }
        const list = (data?.records || [])
          .filter((e) =>
            [
              'CUSTOMER_SETTLE_APPLY_WAIT_CONFIRM',
              'CUSTOMER_WAIT_CONFIRM',
              'COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED',
              'COMPANY_COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED'
            ].includes(e.todoType)
          )
          .map((item) => {
            return {
              ...item
              // todoTypeName: this.todoTypeMap[item.todoType]
            }
          })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('待办列表获取', error)
      }
    },

    async handleToDetail(item, index) {
      const type = item.todoType
      /* 已读 */
      !item.isRead &&
        (await this.$http('broker/todoRead', {
          id: item.id
        }))
      this.dataList[index].isRead = 1

      let pageName = 'broker-detail'
      let params = {
        brokerId: item.businessId,
        todoId: item.id,
        sourceFrom: 'todo'
      }

      if (type === 'CUSTOMER_SETTLE_APPLY_WAIT_CONFIRM') {
        // 结算申请待确认 - 点击查看到客户详情页-结算信息-待确认
        pageName = 'broker-customer-Info'
        params = {
          bringOrderId: item.businessId,
          currentStatusIndex: '1',
          todoId: item.id
        }
      } else if (type === 'CUSTOMER_WAIT_CONFIRM') {
        // 报备客户待确认 - 点击查看跳转到带单客户列表定位到该客户
        pageName = 'broker-list'
        params = { bringOrderId: item.businessId, tabType: 'bringOrder', todoId: item.id }
      } else if (type === 'COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED') {
        // 合作取消待确认 - 点击查看跳转到中介详情页
        pageName = 'broker-detail'
        params = {
          brokerId: item.businessId,
          todoId: item.id,
          sourceFrom: 'todo'
        }
      } else if (type === 'COMPANY_COOPERATIVE_CANCELLATION_TO_BE_CONFIRMED') {
        // 企业合作取消待确认 - 点击查看跳转到中介详情页
        pageName = 'broker-detail'
        params = {
          companyId: item.businessId,
          belongCompany: '1',
          tagType: 'company',
          todoId: item.id,
          sourceFrom: 'todo'
        }
      }
      if (pageName) {
        this.$jumpTo({
          name: pageName,
          params: params
        })
      }
    },
    handleSearchClick() {
      this.$emit('handleSearchClick')
    },
    handleSearch(text) {
      this.params.searchKeyword = text
      this.getDataList()
    },
    async initStart() {
      this.getDataList()
      this.$nextTick(async () => {
        const scrollContentRect = await this.$u.getRect('#scrollContent')
        const scrollContentTop = scrollContentRect?.top || 0
        const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
        const safeBottomHeight = safeBottomCustomerRect?.height || 0

        this.scrollContentStyle = objectToStyle({
          height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
        })
      })
    }
  },
  onShow(query) {
    this.query = this.$deepClone(query)
    this.initStart()
  },
  async onLoad(query) {
    this.query = this.$deepClone(query)
    this.initStart()

    uni.$on('refreshBrokerTodo', (params) => {
      this.initStart()
    })
  },
  onUnLoad() {
    uni.$off('refreshBrokerTodo')
  }
}
</script>

<style lang="scss" scoped>
.page-content {
  height: 0;
  .scroll-content {
    box-sizing: border-box;
    .todo-list {
      background: #ffffff;
      border-radius: 12rpx;
      .todo-title {
        margin-top: 12rpx;
        .todo-dot {
          width: 14rpx;
          height: 14rpx;
          background: #f23c3c;
          border-radius: 50%;
        }
        .todo-title-text {
          font-weight: 500;
          font-size: 32rpx;
          color: #333333;
          letter-spacing: 0;
          line-height: 30rpx;
          margin-left: 6rpx;
        }
      }
      .todo-content-info {
        font-weight: 400;
        font-size: 24rpx;
        color: #999999;
      }
      .todo-btn {
        width: 202rpx;
        height: 64rpx;
        background: #f6faff;
        border: 1rpx solid #e5f0fd;
        border-radius: 32rpx;
        .todo-btn-text {
          font-weight: 400;
          font-size: 26rpx;
          color: #4367ff;
          letter-spacing: 0;
          text-align: center;
        }
      }
    }
  }
}
</style>

<template>
  <view class="op-height-100vh">
    <view class="page-head">
      <!-- 搜索 -->
      <view class="search-box">
        <sl-search
          @onSearch="handleSearch"
          placeholder="客户手机号/客户姓名/报备人"
          v-model="params.searchKey"
          clearabled
          bgColor="#F7F7F7"
          padding="0"
        ></sl-search>
      </view>
    </view>
    <view class="page-content">
      <scroll-view
        id="scrollContent"
        class="scroll-content"
        :scroll-top="scrollTop"
        :style="scrollContentStyle"
        scroll-y
        @scrolltolower="reachBottom"
      >
        <view
          class="service-list op-flex op-flex-y-center"
          v-for="(item, index) in dataList"
          :key="index"
          :class="{ 'op-m-b-base': index !== dataList.length - 1 }"
          @click="handleCheck(index)"
        >
          <view class="op-m-l-lg">
            <u-checkbox :checked="item.checked" @change="handleCheck(index)"></u-checkbox>
          </view>
          <view class="service-list-item op-flex-1">
            <BringOrderItem
              :item="item"
              :index="index"
              :btnPermission="false"
              :showFooter="false"
              :showBell="false"
              @telDecrypt="
                (tel, index) => {
                  dataList[index].tel = tel
                }
              "
            ></BringOrderItem>
          </view>
        </view>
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
      </scroll-view>

      <view class="page-footer">
        <view class="op-flex op-flex-between op-flex-y-center op-m-x-lg">
          <view @click="handleCheckedAll" class="op-flex-y-center">
            <u-checkbox :checked="selectAll" @change="handleCheckedAll"></u-checkbox>
            <text>全选</text>
          </view>
          <view>
            <u-button
              type="primary"
              shape="circle"
              size="small"
              :text="btnTextMap[params.status] + '（' + dataList.filter(({ checked }) => checked).length + '）'"
              @click="handleConfirm"
            ></u-button>
          </view>
        </view>
      </view>
    </view>
    <view id="safeBottomCustomer" class="safe-bottom-customer"></view>
  </view>
</template>

<script>
import { Modal } from '@/utils/dialog'
import BringOrderItem from '@/pages-super-broker/components/bringOrder/components/BringOrderItem.vue'
export default {
  components: { BringOrderItem },
  props: {
    navBoxHeight: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      btnTextMap: {
        wait_confirm: '确认接收',
        reported_order: '分配客户'
      },
      selectAll: false,
      selectList: [],
      params: {
        searchKey: '',
        id: '',
        companyId: '', // 企业ID
        brokerId: '', // 中介ID
        status: '', // 客户状态；待确认、已驳回、已报备、已签合同
        settleStatus: '', // 结算状态；未结算、已结算
        contractType: '', // 合同类型
        pageNo: 1,
        pageSize: 50
      },
      dataList: [],
      total: 0,
      scrollTop: 0,
      scrollContentStyle: 'height: calc(100vh - 270rpx)'
    }
  },
  watch: {
    dataList: {
      handler(list) {
        const arr = list.filter(({ checked }) => checked)
        this.$nextTick(() => {
          if (list.length > 0 && arr.length === list.length) {
            this.selectAll = true
          } else {
            this.selectAll = false
          }
        })
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    handleCheck(index) {
      this.$nextTick(() => {
        this.dataList[index].checked = !this.dataList[index].checked
      })
    },
    handleCheckedAll() {
      this.$nextTick(() => {
        this.selectAll = !this.selectAll
        this.dataList = this.dataList.map((item) => {
          item.checked = this.selectAll
          return item
        })
      })
    },
    handleConfirm() {
      this.selectList = this.dataList.filter((_) => _.checked)
      if (!this.selectList?.length) {
        return this.$Toast('请选择报备客户')
      }
      if (this.params.status === 'wait_confirm') {
        Modal({
          title: '温馨提示',
          content: '是否确认接收选中的报备客户？',
          showCancel: true,
          confirmText: '确认',
          cancelText: '取消',
          confirm: () => {
            this.receiveRequest()
          }
        })
      } else if (this.params.status === 'reported_order') {
        const params = {
          positionType: '',
          callBack: 'BRING_ORDER_ITEM_ALLOCATION_CALLBACK',
          title: '选择人员'
        }
        this.$jumpTo({ name: 'choose-member', params })
        uni.$once('BRING_ORDER_ITEM_ALLOCATION_CALLBACK', this.handleAssignedCustomer)
      }
    },
    // 分配
    async handleAssignedCustomer(e) {
      const assignedMember = e.length ? e[0] : {}
      this.$showLoading('正在分配...')
      const { status, message } = await this.$http('broker/allocateOrderCustomer', {
        customerIdList: this.selectList.map(({ id }) => id),
        allocateId: assignedMember.id
      })
      this.$hideLoading()
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.selectList = []
      uni.$emit('UPDATE_BRING_ORDER_LIST')
      this.$Toast('分配成功')
      this.getDataList(1)
    },
    // 接收接口请求
    async receiveRequest() {
      const params = {
        customerIdList: this.selectList.map(({ id }) => id)
      }
      this.$showLoading('正在接收...')
      const { status, message } = await this.$http('broker/receiveBringOrderCustomer', params)
      this.$hideLoading()
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.selectList = []
      uni.$emit('UPDATE_BRING_ORDER_LIST')
      this.$Toast('接收成功')
      this.getDataList(1)
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    handleSearch(text) {
      this.dataList = []
      this.params.searchKey = text
      this.getDataList(1)
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      if (pageNo === 1) {
        this.dataList = []
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)

      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/getBringOrerPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '列表获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            checked: false,
            ...item
          }
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        this.loadError = true
        this.$Toast('列表获取失败')
      }
    }
  },
  async onLoad(query) {
    this.params.status = query.status
    await this.getDataList(1)
  },
  async onPullDownRefresh() {
    await this.getDataList(1)
    uni.stopPullDownRefresh()
  }
}
</script>

<style lang="scss" scoped>
.page-head {
  background: #ffffff;
  border-radius: 0 0 24rpx 24rpx;
  .search-box {
    padding: 24rpx;
    .input-box {
      height: 70rpx;
      background: #f7f7f7;
      border-radius: 35rpx;
      overflow: hidden;
    }
  }
  .cooperate-number {
    color: #999999;
    font-size: 24rpx;
    font-weight: 400;
    padding: 24rpx 24rpx 13rpx 24rpx;
    .number-text {
      color: #4378ff;
      font-size: 28rpx;
      font-weight: 600;
    }
  }
}
.page-content {
  height: 0;
  .scroll-content {
    padding: 16rpx 24rpx 24rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      background: #fff;
      border-radius: 16rpx;
    }
  }
}
.page-footer {
  position: fixed;
  left: 0;
  bottom: 0;
  width: 750rpx;
  height: 150rpx;
  line-height: 130rpx;
  background: #fff;
}
.dialog-content {
  width: 545rpx;
  font-size: 28rpx;
  color: #666666;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
}
.popup-bottom-btn {
  width: 100%;
  border-top: 1rpx solid #eee;
  .button {
    width: calc(100% / 2);
    height: 120rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #333333;
    font-weight: bold;
  }
  .cancel {
    color: #333333;
    border-right: 1rpx solid #eee;
  }
  .confirm {
    color: #3278ff;
  }
}
.safe-bottom-customer {
  /* 兼容 iOS < 11.2 */
  height: calc(50px + constant(safe-area-inset-bottom));
  /* 兼容 iOS >= 11.2 */
  height: calc(50px + env(safe-area-inset-bottom));
}
.export-btn {
  height: 60rpx;
}
</style>

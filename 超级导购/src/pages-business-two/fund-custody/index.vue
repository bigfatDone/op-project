<template>
  <div class="fund-custody">
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <view slot="head">
        <div class="op-bg-fff">
          <sl-u-tabs
            :list="tabsList"
            :inactiveStyle="{ fontSize: '30rpx', color: '#333333' }"
            :activeStyle="{ fontSize: '30rpx', color: '#4378FF' }"
            :navStyle="{ padding: '0 6px 0 6px', height: '44px' }"
            :itemStyle="{ padding: '0 6px 0 6px', height: '44px' }"
            :current="currentTabIndex"
            @click="handleClickTabs"
            :scrollable="false"
          ></sl-u-tabs>
        </div>
        <sl-search @onSearch="onSearch()" placeholder="客户手机号/客户姓名" v-model="params.searchKeyword" clearabled>
          <template #right>
            <view class="filter-btn op-m-l-lg" @click="popupShow = true">
              <sl-icon
                label="筛选"
                labelPos="right"
                labelSize="26rpx"
                labelColor="#4378FF"
                space="5"
                name="shaixuan"
                color="#4378FF"
                size="14"
              ></sl-icon>
            </view>
          </template>
        </sl-search>
      </view>

      <view slot="content" class="page-content">
        <view class="fund-custody-item op-p-lg op-m-x-lg op-m-b-lg op-bg-fff" v-for="(item, index) in dataList" :key="index">
          <view class="op-flex-y-center op-m-b-lg">
            <div class="name-panel op-m-r-lg">
              <div class="bg-line"></div>
              <text class="name">{{ item.customerName }}</text>
            </div>
            <text class="phone-icon iconfont icon-lianxidianhua op-m-r-sm"></text>
            <text class="phone">{{ item.customerTel }}</text>
            <!-- <text class="eye-icon iconfont icon-liulan op-m-l-sm"></text> -->
            <text class="status op-flex-1">{{ item.receiptNumStatusName }}</text>
          </view>
          <view class="op-flex-y-center op-m-b-lg">
            <text class="address-icon iconfont icon-weizhi"></text>
            <text class="address">{{ (item.customerRegionText || '').split('.').join('') }}{{ item.customerAddress || '' }}</text>
          </view>
          <view class="op-m-b-lg">
            <text class="label">合同金额：</text>
            <text class="amount-blue">￥{{ getAmountThousands(item.totalContractAmount || 0) }}</text>
          </view>
          <view class="op-flex-y-center op-m-b-lg">
            <div class="op-flex-1">
              <text class="label">支付成功：</text>
              <text class="amount">￥{{ getAmountThousands(item.payAmount || 0) }}</text>
            </div>
            <div class="op-flex-1">
              <text class="label">已放款：</text>
              <text class="amount">￥{{ getAmountThousands(item.checkedAmount || 0) }}</text>
            </div>
          </view>
          <view class="op-flex-y-center btn-list">
            <text class="btn btn-fixed" @click="handleDetail(item)">查看</text>
            <text class="btn btn-auto" @click="handleDetail(item, true)">去支付/验收/退款</text>
            <text class="btn btn-fixed" @click="handleDelete(item)">删除</text>
          </view>
        </view>
      </view>
      <view slot="foot" class="op-bg-fff fund-custody-footer op-p-lg bottom-btn-safe-padding-bottom">
        <view class="submit-btn" @click="handleCreate()">创建收款计划</view>
      </view>
    </sl-scroll-page>

    <u-popup :show="popupShow" mode="right" @close="popupClose" :safeAreaInsetBottom="false">
      <scroll-view scroll-y class="popup-content">
        <view class="filter-group">
          <view class="filter-title">收款期数</view>
          <view class="filter-item-list op-flex op-flex-start op-flex-wrap">
            <view
              class="filter-item"
              :class="{ active: item.value === params.receiptNum }"
              v-for="(item, index) in receiptNumList"
              :key="index"
              @click="params.receiptNum = item.value"
            >
              {{ item.name }}
            </view>
          </view>
        </view>
        <view class="filter-group">
          <view class="filter-title">支付状态</view>
          <view class="filter-item-list op-flex op-flex-start op-flex-wrap">
            <view
              class="filter-item"
              :class="{ active: item.value === params.payStatus }"
              v-for="(item, index) in payStatusList"
              :key="index"
              @click="params.payStatus = item.value"
            >
              {{ item.name }}
            </view>
          </view>
        </view>
        <view class="filter-group">
          <view class="filter-title">验收期数</view>
          <view class="filter-item-list op-flex op-flex-start op-flex-wrap">
            <view
              class="filter-item"
              :class="{ active: item.value === params.checkNum }"
              v-for="(item, index) in checkNumList"
              :key="index"
              @click="params.checkNum = item.value"
            >
              {{ item.name }}
            </view>
          </view>
        </view>
        <view class="filter-group">
          <view class="filter-title">验收状态</view>
          <view class="filter-item-list op-flex op-flex-start op-flex-wrap">
            <view
              class="filter-item"
              :class="{ active: item.value === params.checkStatus }"
              v-for="(item, index) in checkStatusList"
              :key="index"
              @click="params.checkStatus = item.value"
            >
              {{ item.name }}
            </view>
          </view>
        </view>
      </scroll-view>
      <view class="popup-footer">
        <view class="btn cancel" @click="popupReset">重置</view>
        <view class="btn confirm" @click="popupClose()">确定</view>
      </view>
    </u-popup>
  </div>
</template>
<script>
import { Confirm } from '@/utils/dialog'
import { getAmountThousands } from '@/utils/tools'
export default {
  name: 'FundCustody',
  data() {
    return {
      popupShow: false,
      tabsList: [
        { name: '装修客户', type: 'decoration' },
        { name: '定制客户', type: 'custom' }
      ],
      currentTabIndex: 0,
      // 收款期数
      receiptNumList: [
        { name: '全部', value: null },
        { name: '第1期', value: 1 },
        { name: '第2期', value: 2 },
        { name: '第3期', value: 3 }
      ],
      // 支付状态
      payStatusList: [
        { name: '全部', value: null },
        { name: '待支付', value: 1 },
        { name: '支付中', value: 2 },
        { name: '支付成功', value: 3 }
      ],
      // 验收状态
      checkStatusList: [
        { name: '全部', value: null },
        { name: '待确认', value: 1 },
        { name: '已确认', value: 2 }
      ],
      params: {
        receiptNum: null,
        payStatus: null,
        checkNum: null,
        checkStatus: null,
        pageNo: 1,
        pageSize: 5,
        receiptType: 'decoration',
        searchKeyword: ''
      },
      dataList: [],
      total: 0,
      loading: ''
    }
  },
  computed: {
    // 验收期数
    checkNumList() {
      return this.params.receiptType === 'decoration'
        ? [
            { name: '全部', value: null },
            { name: '第1期', value: 1 },
            { name: '第2期', value: 2 },
            { name: '第3期', value: 3 }
          ]
        : [
            { name: '全部', value: null },
            { name: '第1期', value: 1 },
            { name: '第2期', value: 2 },
            { name: '第3期', value: 3 },
            { name: '第4期', value: 4 }
          ]
    }
  },
  onLoad(options) {
    this.params.receiptType = options.receiptType || 'decoration'
    this.getDataList()
    uni.$on('fundCustodyListUpdate', () => {
      this.getDataList()
    })
  },
  onUnload() {
    uni.$off('fundCustodyListUpdate')
  },
  methods: {
    getAmountThousands,
    popupReset() {
      this.params.receiptNum = null
      this.params.payStatus = null
      this.params.checkNum = null
      this.params.checkStatus = null
    },
    handleClickTabs(item) {
      this.currentTabIndex = item.index
      this.params.receiptType = item.type
      // 类型改变时 验收期数参数可能越界重置参数
      if (this.params.receiptType === 'decoration' && this.params.checkNum === 4) {
        this.params.checkNum = null
      }
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    onSearch(e) {
      this.params.searchKeyword = e
      this.getDataList()
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, data, message } = await this.$http('fundCustody/fundCustomerPage', this.params)
      if (!status) {
        this.$Toast(message || '列表获取失败')
        return
      }
      this.dataList = pageNo === 1 ? data?.records : this.dataList.concat(data?.records)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    popupClose() {
      this.popupShow = false
      this.getDataList()
    },
    handleDelete(item) {
      Confirm({
        title: '警告',
        content: `请确认是否删除?`,
        confirm: async () => {
          const { status, message } = await this.$http('fundCustody/fundCustomerDelete', { id: item.id })
          this.$Toast(message)
          if (status) {
            this.getDataList()
          }
        }
      })
    },
    handleCreate() {
      this.$jumpTo({ name: 'fund-custody-edit', params: { templateType: this.params.receiptType } })
    },
    handleDetail(item, isEdit = false) {
      this.$jumpTo({ name: 'fund-custody-detail', params: { id: item.id, isEdit: isEdit ? 'true' : 'false' } })
    }
  }
}
</script>
<style lang="scss" scoped>
.fund-custody-item {
  border-radius: 16rpx;
  font-weight: 400;
  font-size: 24rpx;
  .name-panel {
    position: relative;
    .bg-line {
      position: absolute;
      height: 22rpx;
      background-image: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
      border-radius: 32rpx;
      left: 0;
      right: 0;
      bottom: 0;
    }
  }
  .name {
    position: relative;
    z-index: 1;
    line-height: 50rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 36rpx;
    color: #333333;
  }
  .phone-icon {
    font-size: 36rpx;
    color: #06c285;
  }
  .eye-icon {
    font-size: 28rpx;
    color: #666;
  }
  .phone {
    line-height: 40rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
  }
  .status {
    line-height: 40rpx;
    font-family: PingFangSC-Regular;
    font-size: 28rpx;
    color: #4367ff;
    text-align: right;
  }
  .address-icon {
    color: #cccccc;
    margin-right: 12rpx;
    font-size: 24rpx;
  }
  .address {
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    color: #666666;
    font-size: 24rpx;
  }
  .label {
    color: #666666;
  }
  .amount-blue {
    color: #4378ff;
    font-size: 30rpx;
    font-weight: 600;
  }
  .amount {
    color: #666666;
    font-weight: 600;
  }
  .btn {
    flex: 1 1 auto;
    line-height: 68rpx;
    background: #f6faff;
    border: 1rpx solid #e5f0fd;
    border-radius: 34rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #4367ff;
    text-align: center;
    & + .btn {
      margin-left: 24rpx;
    }
    &.btn-fixed {
      min-width: 120rpx;
      padding: 0 15rpx;
      text-align: center;
    }
    &.btn-auto {
      padding: 0 20rpx;
      max-width: 100%;
    }
  }
}
// 底部操作区
.fund-custody-footer {
  // position: fixed;
  width: 100%;
  // bottom: 0;
  box-shadow: 0px 2px 4px 0px #333;
  z-index: 9;
  box-sizing: border-box;
  background: #fff;
  .submit-btn {
    line-height: 88rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 44rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
.popup-content {
  box-sizing: border-box;
  width: 584rpx;
  height: calc(100vh - 88rpx - 36rpx);
  padding-left: 36rpx;
  color: #333333;
  .filter-title {
    padding-top: 36rpx;
    line-height: 45rpx;
    font-size: 32rpx;
    font-weight: 500;
    font-family: PingFangSC-Medium;
  }
  .filter-item {
    width: 160rpx;
    height: 70rpx;
    line-height: 68rpx;
    border-radius: 35rpx;
    background: #f0f1f4;
    border: 1rpx solid #f0f1f4;
    margin-top: 24rpx;
    margin-right: 16rpx;
    text-align: center;
    font-size: 28rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    &.active {
      font-family: PingFangSC-Medium;
      font-weight: 500;
      background: #e9efff;
      color: #4378ff;
      border-color: #b2c8ff;
    }
  }
}
.popup-footer {
  display: flex;
  padding-left: 36rpx;
  .btn {
    width: 244rpx;
    line-height: 86rpx;
    background: #ffffff;
    border: 1rpx solid #999999;
    border-radius: 44rpx;
    margin-right: 24rpx;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 34rpx;
    text-align: center;
  }
  .cancel {
    color: #666666;
    background: #ffffff;
    border-color: #999999;
  }
  .confirm {
    color: #ffffff;
    background: #4378ff;
    border-color: #4378ff;
  }
}
</style>

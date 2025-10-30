<template>
  <view class="slect-owner-page">
    <view class="out-search-box">
      <view class="op-flex-1 search-box">
        <sl-search
          class="op-flex-1"
          placeholder="搜索中介归属人/中介姓名"
          padding="0"
          backgroundColor="#FFF"
          v-model="params.searchKeyWord"
          @onSearch="onSearch"
          @onClear="onSearch"
          :showAction="false"
        >
          <template #right>
            <view class="search-btn" @click="onSearch()">搜索</view>
          </template>
        </sl-search>
      </view>
    </view>
    <scroll-view
      id="scrollContent"
      class="scroll-content"
      :scroll-top="scrollTop"
      :style="scrollContentStyle"
      scroll-y
      @scrolltolower="reachBottom"
    >
      <template v-if="dataList.length > 0">
        <view
          class="service-list"
          v-for="(item, index) in dataList"
          @click="reportItemClick(item, index)"
          :key="index"
          :class="{ 'op-m-b-base': index !== dataList.length - 1 }"
        >
          <sl-choose-icon v-model="item.checked" activeColor="#4378ff"></sl-choose-icon>
          <view class="service-list-item">
            <CooperateIndividualsItem :item="item" :btnPermission="[]" isSelect></CooperateIndividualsItem>
          </view>
        </view>
      </template>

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
    <div class="bottom-box">
      <div class="op-flex op-flex-between">
        <div class="op-flex-xy-center" @click="handleSelectAll">
          <sl-choose-icon v-model="selectAll" activeColor="#4378ff"></sl-choose-icon>
          全选
        </div>
        <div class="btn" @click="submitSplit">分配中介（{{ currentCheckArr.length }}）</div>
      </div>
    </div>
    <u-popup
      :show="showAllocationPopup"
      mode="center"
      :closeOnClickOverlay="false"
      round="12rpx"
      zIndex="999999"
      width="100%"
      :safeAreaInsetBottom="false"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">分配方式</view>
        <view class="content op-flex-column">
          <u-radio-group placement="column" v-model="brokerInviter.changeType">
            <view>
              <u-radio
                activeColor="#4378ff"
                shape="circle"
                :name="1"
                label="修改中介归属导购，并修改历史数据归属导购后续中介产生客户归属新导购；"
              ></u-radio>
            </view>
            <view style="margin-top: 40rpx">
              <u-radio
                activeColor="#4378ff"
                shape="circle"
                :name="2"
                label="仅修改中介归属导购，历史客户不修改后续中介产生客户归属新导购；"
              ></u-radio>
            </view>
          </u-radio-group>
        </view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showAllocationPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="submitBrokerInviter">确认</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { cooperateStatusMap } from '@/pages-super-broker/static/index'
import CooperateIndividualsItem from '../components/cooperate/components/CooperateIndividualsItem.vue'
export default {
  components: {
    CooperateIndividualsItem
  },
  data() {
    return {
      params: {
        searchKeyWord: '',
        pageNo: 1,
        pageSize: 10,
        channelMode: '',
        orderDescs: [{ col: 'cooperation_time', desc: true }]
      },
      scrollContentStyle: 'height: calc(100vh - 116px)',
      dataList: [],
      scrollTop: 0,
      selectAll: false,
      showAllocationPopup: false,
      brokerInviter: {
        changeType: 1,
        orgInviterId: ''
      },
      currentCheckArr: [],
      loadingStatus: 'nomore'
    }
  },
  onLoad(query) {
    this.params.channelMode = query.channelMode
    this.getDataList()

    // 监听选择导购回调
    uni.$on('CHOOSE_MEMBER_CALLBACK', (data) => {
      const info = data[0] || {}
      this.brokerInviter.orgInviterId = info.id
      this.showAllocationPopup = true
    })
  },
  methods: {
    getCurrentCheckHandle() {
      this.currentCheckArr = this.dataList.filter((item) => {
        return item.checked
      })
    },
    onSearch() {
      this.resetParams()
      this.getDataList()
    },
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
        const { status, data, message } = await this.$http('broker/brokerMarketPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '合作列表获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item,
            statusName: cooperateStatusMap[item.status],
            daysDiff: this.handleDayNum(item.cooperationTime)
          }
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      }
    },
    // 计算天数
    handleDayNum(date) {
      if (!date) {
        return 0
      }
      const target = new Date(date)
      target.setHours(0, 0, 0, 0)
      const now = new Date()
      const diffTime = Math.abs(Number(target) - Number(now)) // 计算毫秒差
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) // 转换为天数
      return diffDays
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getDataList()
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.dataList = []
    },
    reportItemClick(item, index) {
      this.$set(item, 'checked', !item.checked)
      this.getCurrentCheckHandle()
    },
    handleSelectAll() {
      const value = !this.selectAll
      this.selectAll = value
      this.dataList.forEach((_) => {
        _.checked = value
      })
      this.getCurrentCheckHandle()
    },
    submitSplit() {
      if (!this.currentCheckArr.length) {
        this.$Toast('请选择要分配的中介')
        return
      }
      const params = {
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择人员',
        multiple: ''
      }
      this.$jumpTo({
        name: 'choose-member',
        params
      })
    },
    async submitBrokerInviter() {
      const ids = this.currentCheckArr.map((item) => item.brokerId)
      const params = {
        brokerIdList: ids,
        ...this.brokerInviter
      }
      const { status, data, message } = await this.$http('broker/changeBrokerInviterForOrg', params)
      this.showAllocationPopup = false
      if (!status) {
        return this.$Toast(message || '操作失败')
      }
      this.$Toast('操作成功')
      // 初始化数据
      this.brokerInviter = {
        changeType: 1,
        orgInviterId: ''
      }
      this.currentCheckArr = []
      this.getDataList()
      uni.$emit('refreshBroker', {
        tabType: 'cooperate'
      })
    }
  },
  onUnLoad() {
    uni.$off('CHOOSE_MEMBER_CALLBACK')
  }
}
</script>
<style lang="scss" scoped>
.slect-owner-page {
  .out-search-box {
    background: #fff;
    padding: 20rpx 20rpx;
  }
  .search-box {
    background: #f1f3f5;
    border: 2rpx solid #c4d5ff;
    border-radius: 999rpx;
    box-sizing: content-box;
    overflow: hidden;
  }
  .search-btn {
    line-height: 1;
    padding: 20rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 4rpx solid #c4d5ff;
    font-size: 28rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
  }
  .service-list {
    display: flex;
    align-items: center;
    margin: 20rpx 0;
    padding-right: 20rpx;
    .service-list-item {
      flex: 1;
    }
  }
  .bottom-box {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 24rpx 48rpx;
    background: #fff;
    box-shadow: 0rpx -11rpx 4rpx 0rpx rgba(237, 237, 237, 0.5);
    .select-num {
      font-size: 24rpx;
      color: #999999;
    }
    .btn {
      width: 240rpx;
      height: 60rpx;
      line-height: 60rpx;
      background: #4378ff;
      border-radius: 30rpx;
      font-size: 26rpx;
      color: #ffffff;
      text-align: center;
    }
  }
  .dialog-content {
    width: 545rpx;
    font-size: 28rpx;
    color: #666666;
    padding-bottom: 60rpx;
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
      height: 90rpx;
      line-height: 100rpx;
      text-align: center;
      font-size: 30rpx;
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
}
</style>

<template>
  <view class="family-reward-list">
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom" customStyle="margin-bottom: 110rpx">
      <view slot="head">
        <view class="op-p-x-lg op-p-t-lg op-flex-xy-center search-content-box">
          <sl-drop-down-select
            title="状态"
            :list="statusList"
            @confirm="statusConfirm"
            v-model="params.auditStatus"
            class="op-flex op-p-r-10 status-box"
            v-if="statusList && statusList.length"
            titleSize="28"
            headBgColor="transparent"
          ></sl-drop-down-select>
          <!-- 搜索区域 -->
          <view class="op-flex-1 search-box">
            <sl-search
              v-model="params.searchKeyword"
              class="op-flex-1"
              placeholder="输入客户姓名/手机号搜索"
              padding="0"
              backgroundColor="#FFF"
              @onSearch="onSearch"
              @onClear="onSearch"
              :showAction="false"
              :clearabled="true"
            ></sl-search>
          </view>
        </view>
      </view>
      <view slot="content" class="page-content op-m-20">
        <view class="op-p-lg op-m-b-20 op-bg-fff list-item" v-for="(item, index) in dataList" :key="index">
          <view class="op-flex op-flex-y-center" @click="jumpToDetail(item)">
            <view class="avatar">
              <u-image width="110rpx" height="110rpx" mode="aspectFill" shape="circle" :lazyLoad="false" :src="avatarSrc"></u-image>
            </view>
            <view class="des op-flex-1">
              <view class="op-flex op-flex-between op-flex-y-center op-m-b-10">
                <view class="des-weight">{{ item.customerName || '' }}</view>
                <view class="des-weight">{{ item.customerTel || '' }}</view>
                <view class="des-status" :style="{ backgroundColor: statusMapBg[item.auditStatus] }">{{ item.auditStatusText || '' }}</view>
              </view>
              <view class="op-m-b-10" style="font-size: 26rpx; color: #333">{{ item.productionContractNo }}</view>
              <view class="op-m-b-10">订单编号：{{ item.productionOrderNo }}</view>
              <view>{{ formatDate(item.createDt, 'yyyy/MM/dd HH:mm:ss') || '' }}</view>
            </view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
export default {
  data() {
    return {
      params: {
        searchKeyword: '',
        pageNo: 1,
        pageSize: 20,
        auditStatus: ''
      },
      loading: '',
      statusList: [
        { label: '全部', value: '', checked: false },
        { label: '草稿', value: 'draft', checked: false },
        { label: '待审核', value: 'auditing', checked: false },
        { label: '初审通过', value: 'init_pass', checked: false },
        { label: '初审不通过', value: 'init_no_pass', checked: false },
        { label: '终审通过', value: 'end_pass', checked: false },
        { label: '终审不通过', value: 'end_no_pass', checked: false }
      ],
      dataList: [],
      showTips: false,
      avatarSrc: DEFAULT_HEAD,
      statusMapBg: {
        draft: '#b0b0b0',
        auditing: '#ffc148',
        init_pass: '#08822c',
        init_no_pass: '#ec646c',
        end_pass: '#08822c',
        end_no_pass: '#ec646c'
      }
    }
  },
  methods: {
    formatDate,
    onSearch() {
      this.getRecords()
    },
    statusConfirm() {
      this.getRecords()
    },
    jumpToDetail(item) {
      this.$jumpTo({
        name: 'reward-application-index',
        params: {
          auditStatus: item.auditStatus,
          id: item.id
        }
      })
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getRecords(this.params.pageNo + 1)
      }
    },
    async getRecords(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      const { status, message, data } = await this.$http('business/jiapeiSelectPage', this.params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }

      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loading = 'success'
    }
  },
  onShow() {
    this.getRecords()
  }
}
</script>
<style lang="scss" scoped>
.search-box {
  background: #fff;
  border-radius: 999rpx;
  box-sizing: content-box;
  overflow: hidden;
}
.page-content {
  color: #999;
  font-weight: 400;
  font-size: 24rpx;
  .list-item {
    box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
    border-radius: 12rpx;
  }
  .avatar {
    margin-right: 20rpx;
  }
  .des-weight {
    font-size: 26rpx;
    font-weight: 600;
    color: #333;
  }
  .des-status {
    font-size: 22rpx;
    color: #fff;
    padding: 4rpx 14rpx;
    background-color: #08822c;
    margin-left: 40rpx;
    border-radius: 6rpx;
  }
}
</style>

<template>
  <view class="statistics-details_container op-flex-column">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="drop-select-container">
      <DropSelect @monthConfirm="monthConfirm" :type="options.type" :curDate="monthValue" :selectIds="selectIds"></DropSelect>
    </view>
    <view class="data-card">
      <view class="card-title op-flex-between op-flex-y-center card-padding">
        <view class="title-left">合计{{ total }}条</view>
        <view class="title-right">{{ dateRangeDate }}</view>
      </view>
    </view>
    <view class="table-content op-flex-1">
      <scroll-view
        :refresher-enabled="false"
        :scroll-x="true"
        :scroll-y="true"
        :scroll-left="scrollLeft"
        :enhanced="true"
        :bounces="false"
        :show-scrollbar="false"
        style="width: 100%; height: 100%; white-space: nowrap"
        @scrolltolower="reachBottom"
      >
        <template v-if="dataList.length">
          <view class="table-row op-flex op-flex-y-center">
            <view
              :class="[
                'table-cell',
                'cell-head',
                dataKeyObj[key].includes('时间') ? 'specT-cell' : '',
                dataKeyObj[key] === '门店' ? 'specS-cell' : ''
              ]"
              v-for="(key, index) in Object.keys(dataKeyObj)"
              :key="index"
            >
              <view class="op-flex op-flex-xy-center">
                <view>{{ dataKeyObj[key] }}</view>
                <view class="op-m-l-10" @click="showTips = true" v-if="dataKeyObj[key] === '设计师'">
                  <u-icon name="question-circle" color="#666" size="26rpx"></u-icon>
                </view>
              </view>
            </view>
          </view>
          <view class="table-row op-flex op-flex-y-center" v-for="(item, index) in dataList" :key="index" @click="jumpToDetail(item)">
            <view
              :class="[
                'table-cell',
                'op-ellipsis',
                dataKeyObj[key].includes('时间') ? 'specT-cell' : '',
                dataKeyObj[key] === '门店' ? 'specS-cell' : ''
              ]"
              v-for="(key, keyIndex) in Object.keys(dataKeyObj)"
              :key="keyIndex"
            >
              {{
                dataKeyObj[key].includes('时间') && item[key]
                  ? formatDate(item[key], 'yyyy-MM-dd HH:mm')
                  : item[key] === null
                  ? '-'
                  : item[key]
              }}
            </view>
          </view>
        </template>
        <view class="op-p-y-lg">
          <u-loadmore
            v-if="loading === '' || loading === 'loading' || (loading !== 'loading' && dataList.length)"
            :status="loadStatus || ''"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <view v-else>
            <u-empty mode="list" :text="emptyText" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
          </view>

          <view class="go-on-loadmore op-phone" v-if="loadStatus === 'loadmore'" @click="reachBottom">继续加载</view>
        </view>
      </scroll-view>
    </view>

    <view class="table-btn">
      <u-button type="primary" @click="downloadUrl" shape="circle">下载明细</u-button>
    </view>

    <view>
      <u-popup
        :show="showPopup"
        mode="center"
        @close="showPopup = false"
        round="12rpx"
        closeable
        zIndex="999999"
        :safeAreaInsetBottom="false"
      >
        <view class="tips_dialog">
          <view style="font-size: 28rpx; font-weight: bold" class="op-m-b-base">明细下载地址：</view>

          <view v-if="detailUrl">
            <view>{{ detailUrl }}</view>
            <view style="color: #4477ff" class="op-m-t-base">注：请复制下载地址后前往浏览器下载</view>
            <view class="op-flex op-flex-between" style="margin: 36rpx 36rpx 0 36rpx">
              <view class="op-m-r-lg op-flex-1"><u-button type="info" size="small" @click="showPopup = false">取消</u-button></view>
              <view class="op-flex-1"><u-button type="primary" size="small" @click="$copyText(detailUrl)">复制</u-button></view>
            </view>
          </view>
          <u-loading-icon color="#4367ff" v-else></u-loading-icon>
        </view>
      </u-popup>
      <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" :safeAreaInsetBottom="false">
        <view class="tips_dialog">设计师为客户首次派尺的设计师</view>
      </u-popup>
    </view>
  </view>
</template>
<script>
import DropSelect from './components/drop-select'
import { dataMapKey } from './config'
import { formatDate, objectToQuery } from '@/utils/tools'
import env from '@/utils/env'

export default {
  components: { DropSelect },
  data() {
    return {
      dateRangeDate: '',
      dataList: [],
      monthValue: '3',
      total: 0,
      userIdList: [],
      departmentIdList: [],
      selectIds: [],
      options: {},
      dataKeyObj: {},
      loading: '',
      scrollLeft: 0,
      showPopup: false,
      detailUrl: '',
      showTips: false,
      params: {
        pageSize: 30,
        pageNo: 1
      },
      title: ''
    }
  },
  computed: {
    loadStatus() {
      let loadStatus = 'loading'
      const statusConfig = {
        loading: 'loading',
        success: 'noData',
        error: 'error'
      }
      loadStatus = statusConfig[this.loading] || 'loading'
      if (this.loading === '') {
        loadStatus = 'loading'
      } else if (this.loading !== 'loading') {
        loadStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      }
      return loadStatus
    }
  },
  mounted() {
    uni.$on('refresh_select_dept_list', (selectList) => {
      this.userIdList = []
      this.departmentIdList = []
      selectList.forEach((item) => {
        if (item.isPeople) {
          this.userIdList.push(item.id)
        } else {
          this.departmentIdList.push(item.id)
        }
      })
      this.selectIds = selectList.map((item) => item.id)
      // 数据概览
      this.getList()
    })
  },
  destroyed() {
    uni.$off('refresh_select_dept_list')
  },
  methods: {
    formatDate,
    monthConfirm(params) {
      this.monthValue = params.monthValue
      this.dateRangeDate = params.dateRange
      this.getList()
      this.scrollLeft = 0 + Math.random()
    },
    async getList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo
      this.loading = 'loading'
      const params = { ...this.params, timeFrame: this.monthValue, userIdList: this.userIdList, departmentIdList: this.departmentIdList }
      const { status, data, message } = await this.$http('statistics/getDetails', params)
      this.loading = 'success'
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '详细获取失败')
        return
      }
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    async downloadUrl() {
      this.detailUrl = ''
      this.showPopup = true
      const params = { ...this.params, timeFrame: this.monthValue, userIdList: this.userIdList, departmentIdList: this.departmentIdList }
      delete params.pageNo
      delete params.pageSize
      const { status, data } = await this.$http('statistics/exportDetails', params)
      this.loading = false
      if (!status) {
        return
      }
      this.detailUrl = env.ossUrl + '/' + data.ossKey
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    jumpToDetail(item) {
      console.log('jumpToDetail', item)
      console.log(this.title)
      if (this.title.includes('客户')) {
        // 跳转客户明细
        this.$jumpTo({
          name: 'customer-info',
          params: {
            customerId: item.customerId,
            serviceId: item.serviceId,
            serviceType: 'all',
            zhHomeCustomerCOCustomerId: item?.decorationCustomerId
          }
        })
      } else if (this.title.includes('潜客')) {
        this.$jumpTo({
          name: 'potential-info',
          params: {
            potentialCustomerId: item.potentialId,
            potCusStatusDesc: item.potCusStatusDesc,
            sourceChannel: item.sourceChannel,
            deleted: '0'
          }
        })
      } else if (this.title.includes('金额') || this.title.includes('合同业绩')) {
        const url = '/finance/#/pages/finance/refund'
        const params = {
          isNeedAuth: 'no',
          serviceId: item.serviceId,
          customerId: item.customerId,
          scope: 'all',
          serviceType: 'all',
          isIndex: 'yes',
          ifReturn: 'no'
        }
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env.aiUrl}${url}?${objectToQuery(params)}`),
            title: '款项管理',
            opCollectId: `sale-tool-page-h5-hetong`
          }
        })
      }
    }
  },
  onLoad(options) {
    this.options = options

    this.options.userIdList && (this.userIdList = this.options.userIdList.split(','))
    delete this.options.userIdList
    this.options.departmentIdList && (this.departmentIdList = this.options.departmentIdList.split(','))
    delete this.options.departmentIdList
    this.monthValue = this.options.monthValue || '3'
    delete this.options.monthValue
    this.selectIds = this.userIdList.concat(this.departmentIdList)

    this.params = { ...this.params, ...options }

    this.title = options.title
    delete this.params.title

    this.dataKeyObj = dataMapKey[options.type]
  }
}
</script>
<style lang="scss" scoped>
.statistics-details_container {
  height: 100vh;
}
.drop-select-container {
  background-color: #fff;
  border-radius: 0 0 24rpx 24rpx;
  overflow: hidden;
}
.data-card {
  background: #fff;
  margin: 24rpx 24rpx 0 24rpx;
  padding: 24rpx;
  border-top-left-radius: 16rpx;
  border-top-right-radius: 16rpx;
  .card-title {
    .title-left {
      font-size: 32rpx;
      font-weight: 600;
      color: #333;
    }
    .title-right {
      font-size: 22rpx;
      font-weight: 400;
      color: #999;
    }
  }
}
.table-content {
  margin: 0 24rpx 24rpx 24rpx;
  border-bottom-left-radius: 16rpx;
  border-bottom-right-radius: 16rpx;
  overflow: hidden;
  overscroll-behavior: none;
}

.table-cell {
  background: #fff;
  width: 180rpx;
  flex-shrink: 0;
  line-height: 86rpx;
  height: 86rpx;
  font-size: 24rpx;
  text-align: center;
  padding: 0 12rpx;
  border-bottom: 2rpx solid #f3f3f3;
  color: #333333;
  &.cell-head {
    background: #f8faff;
    color: #848da4;
  }
  &.specT-cell {
    width: 220rpx;
  }
  &.specS-cell {
    width: 320rpx;
  }
}
.table-btn {
  padding: 24rpx 64rpx 36rpx;
  background: #fff;
}
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
  word-wrap: break-word;
}
</style>

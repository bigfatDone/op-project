<template>
  <view class="report_container op-p-t-20">
    <sl-sticky eleId="serviceNoSticky" :scrollTop="scrollTop" :safeAreaInsetBottom="true">
      <view class="search-select-box">
        <view class="op-p-x-lg op-p-t-lg op-flex">
          <!-- 搜索区域 -->
          <view class="op-flex-1 search-box">
            <sl-search
              class="op-flex-1"
              placeholder="搜索客户姓名/电话/地址等"
              padding="0"
              backgroundColor="#FFF"
              v-model="params.searchText"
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

        <!-- 下拉选择 -->
        <view class="op-flex-xy-center op-p-x-lg">
          <sl-drop-down-select
            :title="reportScope[params.searchType]"
            :list="reportScopeList"
            :isEssential="true"
            @confirm="scopeConfirm"
            v-model="params.searchType"
            class="op-flex op-p-r-30"
            v-if="reportScopeList && reportScopeList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="报备状态"
            :list="reportStatusList"
            @confirm="reportStatusConfirm"
            v-model="params.reportStatus"
            class="op-flex op-p-r-30"
            v-if="reportStatusList && reportStatusList.length"
          ></sl-drop-down-select>
        </view>
      </view>
    </sl-sticky>
    <view class="scroll-content">
      <view
        class="service-list"
        v-for="(item, index) in reportList"
        :key="index"
        :class="{ 'op-m-b-base': index !== reportList.length - 1 }"
      >
        <ReportItem
          :item="item"
          :index="index"
          @read="readItem"
          :params="params"
          @showOtherAction="(e) => showOtherActionFun(e, item)"
        ></ReportItem>
      </view>
      <view class="op-p-b-10">
        <u-loadmore
          v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && reportList.length)"
          :status="loadingStatus"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </view>

    <u-datetime-picker
      v-if="createTimeIsShow"
      :show="createTimeIsShow"
      :value="params[createTimeType]"
      :closeOntapOverlay="true"
      @close="createTimeIsShow = false"
      @cancel="createTimeIsShow = false"
      @confirm="confirmCreateTime"
      mode="date"
    ></u-datetime-picker>

    <!-- 创建报备悬浮按钮 -->
    <view class="create-btn" @click="addReport">
      <view class="op-flex-x-center">
        <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="createBtn"></u-image>
      </view>
      <view class="create-btn-text">创建报备</view>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'

import ReportItem from './components/reportItem'
import env from '@/utils/env'

export default {
  components: { ReportItem },
  props: {
    scrollTop: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      createBtn: `${env.ossCdnUrl}/MTDS/sale-tool-frontend/images/customer/create-btn.png`,
      // 滚动组件距离顶部的高度
      scrollContainerTop: 0,
      // 是否展示搜索模块
      isShowSearchContent: false,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      total: 0,
      reportScope: {
        report: '我的报备'
      },
      reportStatusList: [],
      currentCustomerData: {},
      operateType: '',
      params: {
        searchText: '',
        salesmanId: '',
        reportUserId: '',
        reportStatus: '',
        beginReportDt: '',
        endReportDt: '',
        beginCustomerCreateDt: '',
        endCustomerCreateDt: '',
        searchType: 'report',
        scope: 'self',
        shopId: '',
        pageNo: 1,
        pageSize: 10
      },
      reportList: [],
      confirmReportTips: false,

      createTimeList: {
        beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000,
        endCreateDt: new Date().getTime()
      },
      createTimeType: 'beginCreateDt',
      createTimeIsShow: false
    }
  },
  computed: {
    reportScopeList() {
      return Object.keys(this.reportScope).map((key) => ({ label: this.reportScope[key], value: key }))
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),

    checkCreateTime() {
      const isPass = this.params.beginCreateDt > this.params.endCreateDt
      if (isPass) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
      }
      return isPass
    },
    confirmCreateTime(e) {
      let time = this.createTimeType === 'beginCreateDt' ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(e.value, 'yyyy/mm/dd')} ${time}`).valueOf()
      this.params[this.createTimeType] = time
      this.createTimeList = {
        beginCreateDt: +this.params.beginCreateDt,
        endCreateDt: +this.params.endCreateDt
      }
      this.createTimeIsShow = false
      this.$forceUpdate()
      this.$nextTick(async () => {
        const isPass = await this.checkCreateTime()
        if (!isPass) {
          this.params.pageNo = 1
          this.total = 0
          this.$forceUpdate()
          this.getList()
        }
      })
    },
    addReport() {
      this.$jumpTo({
        name: 'saveReport'
      })
    },
    async getCustomerDicts() {
      // 报备状态字典数据
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_report_status']
      })
      const { ROOT_MTDS_report_status } = data
      this.reportStatusList = ROOT_MTDS_report_status.map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      this.reportStatusList.unshift({ label: '全部', value: '' })
    },

    async getList(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.reportList = [])
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('customer/reportPage', params)
        if (!status) {
          this.loadingStatus = this.reportList.length < this.total ? 'loadmore' : 'nomore'
          this.loading = false
          this.$Toast(message || '报备列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        this.reportList = this.reportList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.reportList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.reportList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('报备列表获取', error)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.reportList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    async onSearch() {
      this.params.pageNo = 1
      this.total = 0
      this.$forceUpdate()
      await this.getList()
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getList()
    },
    resetParams() {
      this.params.searchText = ''
      this.params.pageNo = 1
      this.total = 0
      this.reportList = []
    },
    sortTypeConfirm() {
      this.params.orderByNewCustomer = false
      this.params.pageNo = 1
      this.total = 0
      this.getList()
    },
    // 选择筛选后的回调
    onSelectConfirm() {
      this.params.pageNo = 1
      this.total = 0
      this.getList()
    },
    reportStatusConfirm() {
      this.params.pageNo = 1
      this.total = 0
      this.resetParams()
      this.getList()
    },
    // 选择人员回调
    selectedEmployeesCallback(data) {
      this.operateType = uni.getStorageSync('operateType')
      this.currentCustomerData = uni.getStorageSync('currentCustomerData')
      this.confirmReportTips = false
      setTimeout(() => {
        if (this.confirmReportTips) {
          return
        }
        const memberName = '[ ' + data[0].name + '(' + data[0].shopName + ') ]'
        const tips = `你确定将客户[ ${this.currentCustomerData.customerName} ]报备给${memberName}${this.operateType === 0 ? '审核' : ''}?`
        uni.showModal({
          title: '提示',
          content: tips,
          cancelText: '取消',
          confirmText: '确认',
          confirmColor: '#ff8B15',
          complete: async (res) => {
            if (res.confirm) {
              this.confirmReportTips = true
              this.reportConfirm(data)
            }
          }
        })
      }, 500)
    },

    /* 确认报备 */
    async reportConfirm(data) {
      this.operateType = uni.getStorageSync('operateType')
      this.currentCustomerData = uni.getStorageSync('currentCustomerData')
      // 导购和审核人不能同时选择
      const params = {
        shopId: data[0].shopId,
        reportAuditorId: this.operateType === 0 ? data[0].id : '',
        salesmanId: this.operateType === 1 ? data[0].id : '',
        idList: [this.currentCustomerData.id]
      }
      const { status, message } = await this.$http('customer/reportSales', {
        ...params
      })
      if (status) {
        this.$Toast('报备成功')
        this.getList()
      } else {
        this.$Toast(message || '报备失败')
      }
    }
  },

  // 上拉加载
  onReachBottom() {
    this.reachBottom()
  },
  async onLoad(params) {
    this.loading = false
    this.total = 0
    await this.getCustomerDicts()
    if (params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
      })
    }
    uni.$on('refreshReport', () => {
      this.getList()
    })

    // 选择人员回调
    uni.$on('CHOOSE_MEMBER_CALLBACK', this.selectedEmployeesCallback)

    await this.getList()
  },
  onUnload() {
    uni.$off('refreshReport', this.selectShareShopCallback)
    uni.$off('CHOOSE_MEMBER_CALLBACK', this.selectCaseCallback)
  }
}
</script>

<style lang="scss" scoped>
.report_container {
  padding-bottom: 50px;
  .search-select-box {
    background: #ffffff;
  }
  .add-service {
    font-size: 50rpx;
    color: #4367ff;
    margin-right: 10rpx;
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
  .select-all-button {
    padding-left: 10rpx;
    /* padding-top: 30rpx; */
    border-left: 1rpx solid #d8d8d8;
  }
  .scroll-content {
    padding: 16rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      background: #fff;
      border-radius: 12rpx;
    }
  }
  .loadmore-tips {
    padding: 12rpx 0;
  }
  .op-p-r-30 {
    padding-right: 30px;
    padding-left: 30px;
  }
  .create-btn {
    position: fixed;
    width: 112rpx;
    bottom: 200rpx;
    right: 15rpx;
    z-index: 3;
    .create-btn-text {
      width: 112rpx;
      height: 34rox;
      line-height: 34rpx;
      border-radius: 999rpx;
      font-size: 24rpx;
      font-weight: 600;
      color: #fff;
      position: absolute;
      bottom: -10rpx;
      left: 0;
      background-color: #86a8ff;
      text-align: center;
    }
  }
}
</style>

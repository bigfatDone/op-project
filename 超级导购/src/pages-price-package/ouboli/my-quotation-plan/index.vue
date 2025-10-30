<template>
  <view class="pages-price-package__cupboard-my-program">
    <sl-search v-model="params.keyword" @onSearch="handleSearch"></sl-search>
    <div class="last-update-date-panel op-flex-xy-center op-m-x-lg op-m-b-lg" @click="calendarShow = true">
      <text class="txt op-m-r-base">{{ lastUpdateTxt }}</text>
      <u-icon name="arrow-down" color="#2979ff" size="28rpx"></u-icon>
      <text v-if="params.lastUpdateDtBegin || params.lastUpdateDtEnd" class="txt link op-m-l-base" @click.stop="calendarClear">清除</text>
    </div>
    <u-calendar
      mode="range"
      showTitle="选择更新起止时间"
      :monthNum="7"
      :minDate="minDate"
      :maxDate="maxDate"
      :show="calendarShow"
      :allowSameDay="true"
      @confirm="calendarConfirm"
      :closeOnClickOverlay="true"
      @close="calendarShow = false"
    ></u-calendar>

    <sl-scroll-list
      listId="PackagePlanList"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loadStatus"
      ref="opScrollList"
    >
      <view class="package-plan-list op-m-x-lg" v-if="dataList.length" slot="content">
        <view v-for="(item, index) in dataList" :key="index" class="item op-p-lg op-m-b-base op-bg-fff">
          <div class="title op-flex-y-center">
            <text>{{ item.customerName || '' }}</text>
            <text>{{ item.customerName && item.programmeName ? '-' : '' }}</text>
            <text>{{ item.programmeName || '' }}</text>
          </div>
          <div class="desc op-flex-y-center" v-if="item.customerName || item.phone">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="account-fill" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="value op-m-r-sm">{{ item.customerName || '' }}</text>
            <text class="value">{{ item.phone || '' }}</text>
          </div>
          <div class="desc op-flex-y-center">
            <div class="icon-panel op-m-r-sm">
              <u-icon name="clock-fill" size="28rpx" color="#666"></u-icon>
            </div>
            <text class="label op-m-r-sm">更新时间：</text>
            <text class="value">{{ item.lastUpdateDt | formatDate('yyyy-MM-dd HH:mm:ss') }}</text>
          </div>
          <div class="btns-panel op-m-t-sm op-flex op-flex-end">
            <div class="btn op-m-r-base" @click.stop="editItem(item)">编辑</div>
            <div class="btn op-m-r-base" @click.stop="setItemRelation(item)">关联客户</div>
            <div class="btn" @click.stop="deleteItem(item)">删除</div>
          </div>
        </view>
      </view>
    </sl-scroll-list>
  </view>
</template>

<script>
import { Toast, Confirm } from '@/utils/dialog'
import { formatDate } from '@/utils/tools'

export default {
  components: {},
  filters: {
    formatDate
  },
  data() {
    const now = new Date()
    return {
      showDeleteModal: false,
      minDate: formatDate(new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()), 'yyyy-MM-dd'),
      maxDate: formatDate(now, 'yyyy-MM-dd'),
      calendarShow: false,
      loadStatus: '',
      params: {
        keyword: '',
        lastUpdateDtBegin: '',
        lastUpdateDtEnd: '',
        pageNo: 1,
        pageSize: 20
      },
      dataList: [],
      total: 0,
      bindParams: {
        id: '',
        customerId: '',
        serviceId: '',
        potentialCustomerId: '',
        customerName: '',
        phone: ''
      }
    }
  },
  computed: {
    lastUpdateTxt() {
      if (this.params.lastUpdateDtBegin || this.params.lastUpdateDtEnd) {
        return (
          '更新时间：' +
          formatDate(this.params.lastUpdateDtBegin) +
          '至' +
          (this.params.lastUpdateDtEnd ? formatDate(this.params.lastUpdateDtEnd) : '今')
        )
      }
      return '选择更新起止时间'
    }
  },
  methods: {
    // 输入框搜索 change
    handleSearch(val) {
      this.params.keyword = val || ''
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList()
    },
    // 日期选择确定
    calendarConfirm(e) {
      this.params.lastUpdateDtBegin = new Date(e[0] + ' 00:00:00').getTime()
      this.params.lastUpdateDtEnd = new Date(e[e.length - 1] + ' 23:59:59').getTime()
      this.calendarShow = false
      this.getDataList()
    },
    calendarClear() {
      this.params.lastUpdateDtBegin = ''
      this.params.lastUpdateDtEnd = ''
      this.getDataList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const { status, data } = await this.$http('pricePackage/quotationPlanPageMine', this.params)
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    editItem(item) {
      if (item.bindColumnPackage) {
        this.$jumpTo({
          name: 'ouboli-package-comparison',
          params: {
            planId: item.id,
            type: 'edit'
          }
        })
      } else {
        this.$jumpTo({
          name: 'ouboli-budget-quotation',
          params: {
            planId: item.id
          }
        })
      }
    },
    setItemRelation(item) {
      this.bindParams.id = item.id
      uni.$off('on-selector-customer')
      uni.$once('on-selector-customer', async (customer) => {
        if (customer && customer.selectDataList && customer.selectDataList[0]) {
          if (customer.type === 'serviceNo') {
            this.bindParams.customerId = customer.selectDataList[0]['customerId']
            this.bindParams.customerName = customer.selectDataList[0]['customerName']
            this.bindParams.serviceId = customer.selectDataList[0]['serviceId']
            await this.getServiceNoInfo(customer.selectDataList[0]['serviceId'])
          } else {
            this.bindParams.potentialCustomerId = customer.selectDataList[0]['id']
            this.bindParams.customerName = customer.selectDataList[0]['nickName']
            this.bindParams.phone = customer.selectDataList[0]['tel']
          }
          this.relationCustomer()
        }
      })
      this.$jumpTo({ name: 'choose-customer', params: { autoBack: 'yes', model: 'single' } })
    },
    // 获取服务号详情
    async getServiceNoInfo(serviceId) {
      if (!serviceId) {
        return false
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId
      })
      if (!status) {
        Toast(message || '客户详情获取失败')
      }
      this.bindParams.phone = data.tel
    },
    async relationCustomer() {
      const { status, message } = await this.$http('pricePackage/quotationPlanBindCustomer', this.bindParams)
      if (!status) {
        Toast(message || '关联失败')
      } else {
        this.bindParams = {
          id: '',
          customerId: '',
          serviceId: '',
          potentialCustomerId: '',
          customerName: '',
          phone: ''
        }
        Toast('关联成功')
        this.getDataList()
      }
    },
    deleteItem(item) {
      let tips = '确认删除当前报价方案？请谨慎操作！'
      if (item.customerId || item.potentialCustomerId) {
        tips = '当前方案已关联客户，请谨慎操作！'
      }
      Confirm({
        title: '温馨提示',
        content: tips,
        confirm: async () => {
          const { status, message } = await this.$http('pricePackage/quotationPlanDelete', {
            id: item.id
          })
          if (!status) {
            Toast(message || '删除失败')
          } else {
            this.getDataList()
          }
        }
      })
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  onLoad() {
    this.$refs.opScrollList.initScroll()
    this.getDataList()
    uni.$once('updateMyQuotationPlanData', () => {
      this.getDataList()
    })
  },
  onUnload() {
    uni.$off('on-selector-customer')
    uni.$off('updateMyQuotationPlanData')
  }
}
</script>

<style lang="scss" scoped>
.last-update-date-panel {
  background-color: #fff;
  border-radius: 8rpx;
  .txt {
    font-size: 28rpx;
    line-height: 3em;
    &.link {
      color: $u-type-primary;
      text-decoration: underline;
    }
  }
}
.package-plan-list .item {
  border-radius: 8rpx;
  .shared {
    color: $u-type-error;
    font-size: 24rpx;
  }
  .title {
    color: #333;
    font-weight: bold;
    font-size: 32rpx;
    line-height: 1.5em;
  }
  .desc {
    color: #666;
    font-size: 28rpx;
    line-height: 1.5em;

    .price {
      color: $u-type-warning;
    }
  }
  .btns-panel .btn {
    width: 150rpx;
    height: 50rpx;
    border-radius: 25rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    text-align: center;
    background-color: $u-type-primary-light;
    color: $u-type-primary;
  }
}
</style>

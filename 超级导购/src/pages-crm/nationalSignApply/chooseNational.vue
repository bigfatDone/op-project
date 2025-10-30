<template>
  <view class="main">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading">
      <view slot="head" class="op-m-b-lg">
        <u-alert title="仅展示当前服务号客户姓名、电话一致的国补订单" type="warning"></u-alert>
        <view class="filter op-flex op-flex-xy-center op-bg-fff op-p-y-lg" @click="subsidyActivitySheet = true">
          {{ subsidyActivityName }}
          <view class="op-m-l-20">
            <u-icon :name="subsidyActivitySheet ? 'arrow-up-fill' : 'arrow-down-fill'" color="#000000" size="24rpx"></u-icon>
          </view>
        </view>
        <view class="op-m-x-lg op-m-t-lg">
          <u-input
            v-model="params.searchKeyword"
            placeholder="流水号"
            placeholderStyle="color: #999999;font-size: 24rpx;font-weight: 400;"
            clearable
            confirmType="search"
            :customStyle="{
              height: '70rpx',
              borderRadius: '35rpx',
              backgroundColor: '#ffffff',
              padding: '0 36rpx'
            }"
          >
            <template #prefix>
              <u-icon name="search" color="#999999" size="24"></u-icon>
            </template>
            <template #suffix>
              <view class="search-btn op-m-l-20" @click="searchFn">搜索</view>
            </template>
          </u-input>
        </view>
      </view>
      <view slot="content">
        <view class="op-m-x-lg op-m-b-lg" v-for="(item, index) in dataList" :key="index" @click="handleSelect(item)">
          <view class="card op-flex-y-center op-p-r-base">
            <sl-choose-icon :value="selectedIds.includes(item.id)" :shape="isMultiple ? 'square' : 'circle'"></sl-choose-icon>
            <view class="op-flex-1">
              <sl-cell title="流水号" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ item.no || '-' }}</text>
                </view>
              </sl-cell>
              <sl-cell title="服务号" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ item.serviceNo || '-' }}</text>
                </view>
              </sl-cell>
              <sl-cell title="客户" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ item.customerName || '-' }}</text>
                </view>
              </sl-cell>
              <sl-cell title="手机号" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ item.customerTel || '-' }}</text>
                </view>
              </sl-cell>
              <sl-cell title="金额合计" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">¥ {{ item.totalAmount || '-' }}</text>
                </view>
              </sl-cell>
              <sl-cell title="登记状态" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ getDictNameByValue('ROOT_MTDS_subsidy_order_status', item.status) }}</text>
                </view>
              </sl-cell>
              <sl-cell title="合同状态" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ getDictNameByValue('ROOT_MTDS_econtract_sign_status', item.econtractSignStatus) }}</text>
                </view>
              </sl-cell>
              <sl-cell title="国补活动" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
                <view class="size28 op-flex op-flex-end">
                  <text class="op-color-333">{{ item.activityName || '-' }}</text>
                </view>
              </sl-cell>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="footer-wrap op-flex op-flex-xy-center op-p-y-lg">
          <u-button
            text="确认关联"
            :customStyle="{
              height: '88rpx',
              fontSize: '32rpx',
              borderRadius: '44rpx',
              color: '#ffffff',
              margin: '0 24rpx 24rpx',
              fontWeight: 600,
              backgroundColor: '#4378ff'
            }"
            @click="handleConfirm"
          ></u-button>
        </view>
      </view>
    </sl-scroll-page>

    <u-action-sheet
      :actions="subsidyActivityList"
      :show="subsidyActivitySheet"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      round="16rpx"
      cancelText="取消"
      @select="handleSelectActivity"
      @close="subsidyActivitySheet = false"
    ></u-action-sheet>
  </view>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'

export default {
  data() {
    return {
      loading: '',
      isMultiple: false, // 是否多选
      customerId: '',
      total: 0, // 总条数
      dataList: [],
      selectedNationals: [],
      checkedIds: [],
      subsidyActivityName: '',
      subsidyActivitySheet: false,
      subsidyActivityList: [],
      params: {
        searchKeyword: '',
        filterCustomerId: '',
        customerId: '',
        customerName: '',
        customerTel: '',
        isEcommerce: '', // 是否是电商补贴单
        activityId: '', // 活动ID
        status: 'pay_success', // 状态
        deliveryOrderStatus: '', // 送货单状态
        orgId: '',
        pageSize: 20,
        pageNo: 1
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'getDictNameByValue']),
    orgId() {
      return this.userInfo?.orgId
    },
    selectedIds() {
      return this.selectedNationals.map(({ id }) => id)
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    // 获取国补活动列表(用户可参与的活动)
    async getSubsidyActivityList() {
      this.loading = 'loading'
      const { status, data, message } = await this.$http('stateSubsidy/subsidyOrderActivityList')
      this.loading = ''
      if (!status) {
        this.$Toast(message || '活动获取失败，请稍候重试')
        return
      }
      data.unshift({
        activityName: '全部',
        id: ''
      })
      let activeIndex = 0
      this.subsidyActivityList = (data || []).reduce((prev, cur, index) => {
        if (cur.id === this.params.activityId) {
          activeIndex = index
        }
        const color = this.params.activityId ? (this.params.activityId === cur.id ? '#4378ff' : '#333') : index === 0 ? '#4378ff' : '#333'
        prev.push({
          ...cur,
          name: cur.activityName,
          color: color
        })
        return prev
      }, [])
      this.params.activityId = this.subsidyActivityList[activeIndex].id
      this.subsidyActivityName = this.subsidyActivityList[activeIndex].name
    },
    // 选择活动
    handleSelectActivity(item) {
      this.selectedNationals = []
      const _subsidyActivityList = this.$deepClone(this.subsidyActivityList)
      _subsidyActivityList.forEach((_item, _index) => {
        if (item.id === _item.id) {
          _item.color = '#4378ff'
        } else {
          _item.color = '#333'
        }
      })
      this.subsidyActivityList = _subsidyActivityList
      this.params.activityId = item.id
      this.subsidyActivityName = item.activityName
      this.dataList = []
      this.getDataList()
    },
    searchFn() {
      this.dataList = []
      this.params.pageNo = 1
      this.getDataList()
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.params.pageNo += 1
        this.getDataList()
      }
    },
    async getDataList() {
      this.loading === 'loading'
      const { status, data } = await this.$http('stateSubsidy/subsidyApplySelect', this.params, { loading: '获取数据中...' })
      if (!status) {
        this.loading = 'error'
        this.$Toast('获取数据失败，请稍候重试')
        return
      }
      const list = data?.records || []
      this.dataList = this.dataList.concat(list)
      this.total = data?.total || 0
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'success'

      this.$nextTick(() => {
        if (this.checkedIds.length) {
          this.selectedNationals = this.dataList.filter((item) => this.checkedIds.includes(item.id))
        }
      })
    },
    handleSelect(data) {
      const selected = this.selectedIds.includes(data.id)
      if (selected) {
        const index = this.selectedIds.findIndex((item) => item === data.id)
        this.selectedNationals.splice(index, 1)
      } else {
        this.selectedNationals.push(data)
      }
    },

    async validAssociatedOrder() {
      const { status, message, data } = await this.$http('stateSubsidy/subsidyRegOrderList', {
        customerId: this.customerId,
        subsidyOrderIdList: this.selectedNationals.map(({ id }) => id).filter(Boolean),
        auditStatusList: ['auditing', 'audit_success'] // 审核中|审核通过
      })
      if (!status) {
        this.$Toast(message || '查询申请单列表异常，请稍候重试')
        return false
      }
      return data?.length === 0
    },

    // 确认选择
    async handleConfirm() {
      if (this.selectedNationals.length === 0) {
        return this.$Toast('请选择国补记录')
      }
      const activityIdList = Array.from(new Set(this.selectedNationals.map((item) => item.activityId).filter(Boolean)))
      if (activityIdList.length > 1) {
        return this.$Toast('一个服务号只能关联同一个国补活动区域，请重新选择国补记录。')
      }
      if (!(await this.validAssociatedOrder())) {
        return uni.showModal({
          title: '温馨提示',
          content: '已关联过该国补单数据，不可重复关联，可到历史申请记录查看',
          confirmText: '前往查看',
          confirmColor: '#4378FF',
          success: (res) => {
            if (res.confirm) {
              this.$jumpTo({
                name: 'historyApplyRecords',
                params: { customerId: this.customerId }
              })
            } else if (res.cancel) {
              this.selectedNationals = []
            }
          }
        })
      }
      uni.$emit('CHOOSE-NATIONAL-CALLBACK', this.isMultiple ? this.selectedNationals : [this.selectedNationals[0]])
      this.$back()
    }
  },
  async onLoad(query) {
    // 批量获取字典
    await this.selectDictMapByCon({
      /**
       * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
       * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
       */
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status']
    })
    this.isMultiple = query?.isMultiple === 'yes'
    this.customerId = query?.customerId || ''
    this.params.activityId = query?.activityId || ''
    this.params.filterCustomerId = query?.customerId || ''
    this.checkedIds = query?.checkedIds ? query.checkedIds.split(',') : []
    await this.getSubsidyActivityList()
    await this.getDataList()
  }
}
</script>
<style scoped lang="scss">
.main {
  background: #f5f5f5;
  height: 100vh;
  box-sizing: border-box;
}
.filter {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 32rpx;
  color: #333333;
}
.search-btn {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 28rpx;
  color: #4378ff;
}
.size28 {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 28rpx;
  color: #333333;
  line-height: 40rpx;
}
.card {
  border-radius: 16rpx;
  background: #ffffff;
  margin-bottom: 16rpx;
}
</style>

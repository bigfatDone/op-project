<template>
  <view>
    <scroll-view scroll-y @scrolltolower="reachBottom" class="scroll-view op-p-b-50">
      <view class="card op-m-t-lg op-m-x-lg" v-for="(item, index) in recordsList" :key="index">
        <sl-cell titleWidth="220" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <template #title>
            <view class="date">{{ item.createDt ? formatDate(item.createDt, 'yyyy/MM/dd HH:mm:ss') : '-' }}</view>
          </template>
          <view class="op-flex op-flex-end" :class="[item.auditStatus]">
            <text>{{ item.auditStatusText || '-' }}</text>
          </view>
        </sl-cell>
        <sl-cell v-if="item.auditRemark" title="审核备注" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <view class="op-flex op-flex-end">
            <text class="size28 op-color-333">{{ item.auditRemark }}</text>
          </view>
        </sl-cell>
        <sl-cell title="服务号" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <view class="op-flex op-flex-end">
            <text class="size28 op-color-333">{{ item.serviceNo || '-' }}</text>
          </view>
        </sl-cell>
        <sl-cell title="客户姓名" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <view class="op-flex op-flex-end">
            <text class="size28 op-color-333">{{ item.customerName || '-' }}</text>
          </view>
        </sl-cell>
        <sl-cell title="客户电话" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <view class="op-flex op-flex-end">
            <text class="size28 op-color-333">{{ item.customerTel || '-' }}</text>
          </view>
        </sl-cell>
        <sl-cell title="品牌品类" titleSize="28rpx" :border="true" borderIndent="0 24rpx">
          <view class="op-flex op-flex-end">
            <text class="size28 op-color-333">{{ item.subsidyOrderBrandCategory || '-' }}</text>
          </view>
        </sl-cell>
        <sl-cell title="关联国补服务号" titleWidth="220" titleSize="28rpx" :border="false">
          <view class="op-flex op-flex-end" @click="toSubsidyDetail(item)">
            <text class="size28 op-color-333 op-m-r-10">{{ item.subsidyOrderNo || '-' }}</text>
            <u-icon name="arrow-right" color="#444444" size="24rpx"></u-icon>
          </view>
        </sl-cell>
      </view>
      <view>
        <u-empty v-if="!recordsList.length" mode="list" text="暂无申请记录" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      // 是否正在加载
      loading: false,
      total: 0,
      recordsList: [],
      params: {
        customerId: '',
        marketCode: '', // 事业线编码
        marketCodeList: [], // 事业线编码数组
        orgId: '',
        orgNo: '',
        orgName: '',
        auditStatus: '', // 审核状态
        createDtStart: '',
        createDtEnd: '',
        auditDtStart: '', // 审核时间
        auditDtEnd: '', // 审核时间
        customerName: '', // 下单客户姓名
        customerTel: '', // 下单客户手机号
        serviceNo: '', // 下单服务号
        activityName: '', // 国补活动名称
        subsidyOrderServiceNo: '', // 国补单服务号
        subsidyOrderNo: '', // 国补单流水号
        subsidyOrderCustomerName: '', // 国补单客户姓名
        subsidyOrderCustomerTel: '', // 国补单客户手机
        pageNo: 1,
        pageSize: 20
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },

  methods: {
    formatDate: formatDate,
    async getList() {
      uni.showLoading()
      const { status, data } = await this.$http('stateSubsidy/subsidyApplyOrder', this.params)
      if (!status) {
        uni.hideLoading()
        return
      }
      this.total = data?.total || 0
      const list = data?.records || []
      this.recordsList = this.recordsList.concat(list)
      uni.hideLoading()
    },
    reachBottom() {
      if (this.recordsList.length < this.total) {
        this.params.pageNo += 1
        this.getList()
      }
    },

    async toSubsidyDetail(item) {
      if (!item?.subsidyOrderId) {
        return
      }
      this.$jumpTo({ name: 'gb-detail', params: { subsidyOrderId: item.subsidyOrderId, activityId: item?.activityId || '' } })
    }
  },

  async onLoad(query) {
    this.params.customerId = query?.customerId || ''
    await this.getList()
  }
}
</script>

<style scoped lang="scss">
.card {
  border-radius: 16rpx;
  background: #ffffff;
  .date {
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 30rpx;
    color: #333333;
    letter-spacing: 0;
  }
  .auditing,
  .audit_success,
  .audit_no_pass {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 30rpx;
    letter-spacing: 0;
    text-align: right;
  }
  .auditing {
    color: #ff853f;
  }
  .audit_success {
    color: #11c787;
  }
  .audit_no_pass {
    color: #ff0000;
  }
  .size28 {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    line-height: 40rpx;
  }
}
</style>

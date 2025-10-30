<template>
  <view>
    <scroll-view scroll-y="true" style="height: calc(100vh - 180rpx)">
      <view class="op-p-b-20">
        <template v-for="titleObj in titleList">
          <sl-collapse :title="titleObj.title" :toggler="true" :customStyle="{ margin: '20rpx 20rpx 0' }">
            <template #icon>
              <view class="border"></view>
            </template>
            <template #content>
              <sl-cell
                v-for="(cell, index) in titleObj.cellList"
                :title="cell.label"
                :key="index"
                :isBlock="cell.key === 'share'"
                :border="index !== titleObj.cellList.length - 1"
                :contentBgColor="cell.key === 'share' ? '#f2f2f2' : '#fff'"
              >
                <view v-if="cell.textType === 'time'">
                  {{ formatDate(detail[cell.key], 'yyyy-MM-dd HH:mm:ss') }}
                </view>
                <view v-else>{{ detail[cell.key] || '' }}</view>
              </sl-cell>
            </template>
          </sl-collapse>
        </template>
      </view>
    </scroll-view>
    <view class="fix-btn">
      <view class="safe-bottom op-p-x-lg op-m-b-20">
        <u-button text="点击核销" shape="circle" color="#6892fd" @click="handleSubmit"></u-button>
      </view>
    </view>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
export default {
  data() {
    return {
      detail: {},
      titleList: [
        {
          title: '客户信息',
          cellList: [
            { label: '姓名', key: 'name' },
            { label: '性别', key: 'sex' },
            { label: '手机号', key: 'phone' },
            { label: '详细地址', key: 'address' }
          ]
        },
        {
          title: '拍付订单',
          cellList: [
            { label: '拍付订单号', key: 'orderNum' },
            { label: '创建时间', key: 'createDt', textType: 'time' },
            { label: '付款时间', key: 'payTime', textType: 'time' },
            { label: '退款时间', key: 'refundTime', textType: 'time' },
            { label: '拍付平台', key: 'platform' },
            { label: '品类', key: 'categoryName' },
            { label: '订单优惠内容', key: 'share' },
            { label: '优惠有效期', key: 'effectiveDate' },
            { label: '是否需要核销', key: 'needRemove' }
          ]
        },
        {
          title: '审核信息',
          cellList: [
            { label: '拍付订单状态', key: 'orderStatus' },
            { label: '核销反馈说明', key: '' }
          ]
        },
        {
          title: '返款信息',
          cellList: [
            { label: '返款状态', key: 'paifuRefundStatus' },
            { label: '返款时间', key: '', textType: 'time' },
            { label: '返款金额', key: '' }
          ]
        }
      ]
    }
  },
  methods: {
    // 获取数据
    async getDataDetail(id) {
      const { status, data, message } = await this.$http(
        'customer/getECommerceDetail',
        { id },
        {
          loading: '请求数据中'
        }
      )
      if (!status) {
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      this.detail = data
    },
    formatDate: formatDate,
    handleSubmit() {
      // “未核销”“核销不通过”“已付款”“未付款”状态时，允许用户点击操作核销；
      if (['未核销', '核销不通过', '已付款', '未付款'].includes(this.detail.orderStatus)) {
        // 核销凭证详情
        this.$jumpTo({
          name: 'saveVerification',
          params: { id: this.detail.id, orderId: this.detail.orderId, orderNum: this.detail.orderNum, platform: this.detail.platform }
        })
      } else {
        this.$Toast(`当前状态不可发起核销`)
        return
      }
    }
  },
  onLoad(query) {
    if (query.id) {
      this.getDataDetail(query.id)
    }
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.border {
  width: 10rpx;
  height: 36rpx;
  background: #6892fd;
}
.fix-btn {
  position: fixed;
  bottom: 0;
  width: 100%;
}
</style>
<style scoped>
.op-p-b-40 /deep/ .collapse-head-left .icon {
  margin-right: 12rpx;
}
</style>

<template>
  <sl-collapse title="服务单信息" toggler>
    <template #rightIcon>
      <u-button size="mini" type="primary" @click="jumpServiceDetail">服务单详情</u-button>
    </template>
    <template #content>
      <sl-cell title="品牌品类" titleWidth="140rpx" :content="customerInfo ? customerInfo.brandCategoryName : '-'"></sl-cell>
      <sl-cell title="导购" titleWidth="140rpx" :content="customerInfo ? customerInfo.salesman : '-'"></sl-cell>
      <sl-cell title="姓名" titleWidth="140rpx" :content="customerInfo ? customerInfo.name : '-'"></sl-cell>
      <sl-cell title="电话" titleWidth="140rpx" :content="customerInfo ? customerInfo.tel : '-'"></sl-cell>
      <sl-cell title="地址" titleWidth="140rpx" :content="customerInfo ? customerInfo.address : '-'" :border="false"></sl-cell>
    </template>
  </sl-collapse>
</template>

<script>
import env from '@/utils/env'
export default {
  props: {
    orderId: {
      type: String,
      default: ''
    },
    customerInfo: {
      type: Object,
      default: () => {}
    }
  },
  methods: {
    // 跳转到服务单详情
    jumpServiceDetail() {
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?serviceOrderId=${this.orderId}`),
          title: '服务单详情',
          opCollectId: 'sale-tool-page-h5-fuwudanxiangqing'
        }
      })
    }
  }
}
</script>

<style></style>

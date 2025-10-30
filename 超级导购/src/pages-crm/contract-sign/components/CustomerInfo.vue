<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-08-27 16:06:22
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-25 11:00:57
 * @FilePath: \sale-tool-frontend\src\pages-crm\contract-sign\components\CustomerInfo.vue
-->
<template>
  <view class="section-item op-m-b-lg">
    <view class="section-title op-card-title">客户信息</view>
    <template v-if="serviceInfo">
      <view class="info-item op-flex-y-center">
        <i class="iconfont icon-jibengerenxinxi"></i>
        <span>{{ serviceInfo.name }}</span>
        <span class="op-m-l-10" @longpress="$copyText(serviceInfo.tel, '客户手机号')">{{ serviceInfo.tel }}</span>
        <sl-crm-tel-decrypt
          class="op-m-l-10"
          :tel="serviceInfo.tel"
          :customerId="serviceInfo.customerId"
          :serviceId="serviceInfo.serviceId"
          :orderId="serviceInfo.orderId"
          scene="customer_tel"
          @telDecrypt="
            (tel) => {
              serviceInfo.tel = tel
            }
          "
        ></sl-crm-tel-decrypt>
      </view>
      <view class="info-item op-flex-y-center">
        <i class="iconfont icon-dingwei"></i>
        {{ serviceInfo.address }}
      </view>
    </template>
  </view>
</template>

<script>
import { Toast } from '@/utils/dialog'

export default {
  name: 'CustomerInfo',
  data() {
    return {
      serviceId: '',
      serviceInfo: null
    }
  },
  methods: {
    async init(query) {
      this.serviceId = query.serviceId
      await this.getServiceInfo()
      return this.serviceInfo
    },
    async getServiceInfo() {
      if (!this.serviceId) {
        return Toast('获取客户信息异常')
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId: this.serviceId
      })
      if (!status) {
        return Toast(message || '获取客户信息异常')
      }
      this.serviceInfo = data || null
    }
  }
}
</script>

<style lang="scss" scoped>
.section-item {
  padding: 20rpx;
  background: #fff;
  .section-title {
    margin-bottom: 20rpx;
  }
  .info-item {
    margin-bottom: 10px;
    font-size: 24rpx;
    .iconfont {
      margin-right: 10rpx;
      font-size: 28rpx;
    }
  }
}
</style>

<template>
  <view class="BaseInfo safe-padding-bottom" v-if="isLoad">
    <view class="base-info-content">
      <view class="item">
        <span class="name">订单编号</span>
        <text @longpress="$copyText(orderData.no, '订单编号')" class="content">
          {{ orderData.no || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">工厂合同自编号</span>
        <text @longpress="$copyText(orderData.productionOrderContractNo, '工厂合同自编号')" class="content">
          {{ orderData.productionOrderContractNo || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">品牌品类</span>
        <text
          @longpress="
            $copyText(orderData.brandName || orderData.categoryName ? orderData.brandName + orderData.categoryName : '', '品牌品类')
          "
          class="content"
        >
          {{ orderData.brandName || '' }} {{ orderData.categoryName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">产品类别</span>
        <text @longpress="$copyText(orderData.productCategoryName, '产品类别')" class="content">
          {{ orderData.productCategoryName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">产品渠道</span>
        <text @longpress="$copyText(orderData.productChannelName, '产品渠道')" class="content">
          {{ orderData.productChannelName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">订单进度</span>
        <text @longpress="$copyText(orderData.progressName, '订单进度')" class="content">
          {{ orderData.progressName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">订单状态</span>
        <text @longpress="$copyText(orderData.statusName, '订单状态')" class="content">
          {{ orderData.statusName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">客户姓名</span>
        <text @longpress="$copyText(orderData.customerName, '客户姓名')" class="content">
          {{ orderData.customerName || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">客户电话</span>
        <view class="content">
          <sl-crm-tel-decrypt
            :tel="orderData.customerTel"
            :serviceId="orderData.serviceId"
            scene="customer_tel"
            @longpress="$copyText(orderData.customerTel, '客户手机号')"
            @telDecrypt="telDecryptHandle"
          ></sl-crm-tel-decrypt>
          <text @longpress="$copyText(orderData.customerTel, '客户电话')">
            {{ orderData.customerTel || '' }}
          </text>
        </view>
      </view>
      <view class="item">
        <span class="name">客户地址</span>
        <text @longpress="$copyText(orderData.customerAddress, '客户地址')" class="content">
          {{ orderData.customerAddress || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name">收货人姓名</span>
        <text @longpress="$copyText(orderData.receiver, '收货人姓名')" class="content">
          {{ orderData.receiver || '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">收货人电话</span>
        <text @longpress="$copyText(orderData.receiverTel, '收货人电话')" class="content">
          {{ orderData.receiverTel || '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">收货人地址</span>
        <text @longpress="$copyText(orderData.receiveAddress, '收货人地址')" class="content">
          {{ orderData.receiveAddress || '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">送货方式</span>
        <text @longpress="$copyText(orderData.deliveryOption, '送货方式')" class="content">
          {{ orderData.deliveryOption || '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">创建人</span>
        <text @longpress="$copyText(orderData.creator, '创建人')" class="content">
          {{ orderData.creator || '' }}
        </text>
      </view>
      <view class="item">
        <span class="name" style="width: 240rpx">客户期望安装日期</span>
        <text
          @longpress="$copyText(orderData.expectDeliveryDt ? $u.timeFormat(orderData.expectDeliveryDt) : '', '客户期望安装日期')"
          class="content"
        >
          {{ orderData.expectDeliveryDt ? $u.timeFormat(orderData.expectDeliveryDt) : '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">工厂计划交期</span>
        <text
          @longpress="$copyText(orderData.planDeliveryDt ? $u.timeFormat(orderData.planDeliveryDt) : '', '工厂计划交期')"
          class="content"
        >
          {{ orderData.planDeliveryDt ? $u.timeFormat(orderData.planDeliveryDt) : '暂无' }}
        </text>
      </view>
      <view class="item">
        <span class="name">最新传单时间</span>
        <text @longpress="$copyText(orderData.syncDt ? $u.timeFormat(orderData.syncDt) : '', '最新传单时间')" class="content">
          {{ orderData.syncDt ? $u.timeFormat(orderData.syncDt) : '暂无' }}
        </text>
      </view>
      <view class="item">
        <view class="name">附件</view>
        <sl-upload listType="text" :disabled="true" :value="orderData.attachments" />
      </view>
    </view>
  </view>
</template>
<script>
export default {
  data() {
    return {
      isLoad: false,
      orderId: '',
      orderData: {
        productionOrderContractNo: '',
        attachments: []
      }
    }
  },
  methods: {
    initStart(id) {
      this.orderId = id
      this.getData()
    },
    async getData() {
      const params = {
        scenarioFlag: 'productionOrderViewWXWorkBench',
        id: this.orderId
      }
      const { status, data } = await this.$http('orderQuery/detail', params)
      if (!status || !data) {
        return false
      }
      this.isLoad = true
      this.orderData = data || {}
      this.getOrderAttachmentList()
      // if (this.orderData.productionOrderContractNo) {
      //   await this.getObjAttachment()
      // }
      // console.log(this.orderData)
    },
    async getOrderAttachmentList() {
      const { status, data } = await this.$http('orderQuery/getCustomerOrderAttachmentList', { orderId: this.orderId })
      if (status) {
        this.orderData.attachments = data.filter((_) => {
          // TODO 丢掉无后缀链接数据
          return _.suffix
        })
      }
    },
    async getObjAttachment() {
      const params = {
        contractSelfNo: this.orderData.productionOrderContractNo
      }
      const { status, data } = await this.$http('orderQuery/getObjAttachment', params)
      if (!status || !data) {
        return false
      }
      this.orderData.attachments.push(data)
    },
    async telDecryptHandle(tel) {
      this.orderData.customerTel = tel
    }
  }
}
</script>
<style lang="scss" scoped>
.BaseInfo {
  box-sizing: border-box;
  padding: 0 24rpx 24rpx;
  height: 100%;
  overflow: scroll;
  border-radius: 12rpx;
  .base-info-content {
    background: #fff;
    border-radius: 12rpx;
  }
  .item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10rpx 24rpx;
    min-height: 80rpx;
    border-bottom: 1rpx solid #efefef;

    .name {
      color: #333;
      font-size: 28rpx;
      width: 200rpx;
    }

    .content {
      font-size: 28rpx;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      text-align: right;
    }
  }
}
</style>

<template>
  <div class="zhengfubutie-index safe-padding-bottom">
    <div class="op-flex-1">
      <ZhengfubutieBgBoxEc activityColor="#899ef6" activityImage="MTDS/sale-tool-frontend/images/pages-business/zhengfubutie/bg-ec.jpg">
        <div class="op-p-t-lg op-p-b-lg">
          <div class="title-line op-p-l-lg op-p-r-lg">
            <div class="title">
              <div class="bg"></div>
              <div class="op-relative op-flex op-flex-between">
                <div>客户：{{ subsidyOrderInfo.customerName || '' }}</div>
                <div class="sign-status">{{ subsidyOrderInfo.status | formatStatus }}</div>
              </div>
            </div>
          </div>
          <div class="order-info section-line op-p-x-lg">
            <div class="info-row">客户手机号：{{ subsidyOrderInfo.customerTel || '' }}</div>
            <div class="info-row">安装地址：{{ subsidyOrderInfo.customerAddress || '' }}</div>
            <div class="info-row">登记时间：{{ formatDate(subsidyOrderInfo.createDt, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
            <div class="info-row">所属导购：{{ subsidyOrderInfo.salesman || '' }}</div>
            <div class="info-row">服务号：{{ subsidyOrderInfo.serviceNo || '' }}</div>
            <div class="info-row">所属门店：{{ subsidyOrderInfo.shopName || '' }}</div>
            <div class="info-row">流水号：{{ subsidyOrderInfo.no || '' }}</div>
          </div>
          <div class="order-info section-line op-p-x-lg">
            <div class="title">拍付订单信息</div>
            <div class="info-row">拍付订单号：{{ purchaseOrder.orderNum || '' }}</div>
            <div class="info-row">拍付时间：{{ formatDate(purchaseOrder.takeTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
            <div class="info-row">付款时间：{{ formatDate(purchaseOrder.payTime, 'yyyy/MM/dd HH:mm:ss') || '' }}</div>
            <div class="info-row">拍付平台：{{ purchaseOrder.platform || '' }}</div>
            <div class="info-row">拍付品类：{{ purchaseOrder.categoryName || '' }}</div>
            <div class="info-row op-flex">
              <div class="op-flex-1">
                拍付金额：
                <span class="price">￥{{ getAmountThousands(purchaseOrder.totalAmount || 0) }}</span>
              </div>
              <div class="op-flex-1">
                实付金额：
                <span class="price">￥{{ getAmountThousands(purchaseOrder.payAmount || 0) }}</span>
              </div>
            </div>
            <div class="info-row op-flex">
              <div class="op-flex-1">
                政府补贴金额：
                <span class="price">￥{{ getAmountThousands(purchaseOrder.subsidyAmount || 0) }}</span>
              </div>
              <div class="op-flex-1">
                其他抵扣：
                <span class="price">￥{{ getAmountThousands(purchaseOrder.totalAmount || 0) }}</span>
              </div>
            </div>
            <div class="info-row">拍付内容：</div>
            <div class="shop-name-title">商品名称</div>
            <div class="info-row">{{ purchaseOrder.couponContent }}</div>

            <div class="material-title op-flex op-flex-between">
              <div>上传佐证资料：</div>
            </div>
            <div class="tips">
              (提示：上传资料需包含姓名/电话/以旧换新安装地址/订单交易成功截图，及身份证正反面照片，否则将可能导致总部审核不通过)
            </div>
            <div class="upload-block">
              <sl-upload v-model="subsidyOrderInfo.pictureList" disabled :deletable="false"></sl-upload>
            </div>
          </div>
        </div>
      </ZhengfubutieBgBoxEc>
    </div>
  </div>
</template>
<script>
import { getAmountThousands, formatDate } from '@/utils/tools'
import ZhengfubutieBgBoxEc from '../components/bg-box-ec.vue'

export default {
  components: {
    ZhengfubutieBgBoxEc
  },
  filters: {
    formatStatus(value) {
      const statusMap = {
        sign_todo: '待签约',
        pay_success: '支付完成'
      }
      return statusMap[value] || ''
    }
  },
  data() {
    return {
      // 补贴单ID
      subsidyOrderId: '',
      // 补贴单详情
      subsidyOrderInfo: {},
      customerInfo: {
        customerId: '',
        customerName: '',
        customerTel: ''
      },
      purchaseOrder: {}
    }
  },
  computed: {
    // 合同附件
    econtractPdfAttachmentList() {
      return this.subsidyOrderInfo?.econtractPdfAttachmentList || []
    }
  },
  methods: {
    getAmountThousands,
    formatDate,
    // 获取补贴单详情
    async getSubsidyOrderInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfoEc',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '补贴协议获取失败，请稍候重试')
        return
      }

      this.subsidyOrderInfo = data
      this.purchaseOrder = data.purchaseOrderCo
    }
  },
  onLoad({ subsidyOrderId }) {
    this.subsidyOrderId = subsidyOrderId
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
.zhengfubutie-index {
  .ml-8 {
    margin-left: 8rpx;
  }
  .title-line {
    .title {
      line-height: 50rpx;
      font-family: PingFangSC-SNaNpxibold;
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
      position: relative;
      .bg {
        content: '';
        display: block;
        width: 161rpx;
        height: 12rpx;
        background-image: linear-gradient(270deg, #ffffff 0%, #426bd6 100%);
        position: absolute;
        bottom: 0;
        left: 0;
      }
      .sign-status {
        font-size: 28rpx;
        color: #09c65f;
      }
    }
  }
  .customer-box {
    margin-top: 24rpx;
    padding: 0 24rpx;
    line-height: 98rpx;
    background: #eff3ff;
    border: 1rpx solid #c9d8ff;
    border-radius: 12rpx;
    font-size: 32rpx;
    .info {
      color: #333333;
      max-width: 450rpx;
      &.placeholder {
        color: #999;
      }
    }
  }
  .order-info {
    margin-top: 28rpx;
    color: #333;
    .title {
      margin-bottom: 24rpx;
      font-size: 32rpx;
      font-weight: 600;
    }
    .info-row {
      margin-bottom: 12rpx;
      font-size: 28rpx;
      .price {
        color: #ff853f;
      }
    }
    .shop-name-title {
      margin-top: 20rpx;
      margin-bottom: 18rpx;
      font-weight: 600;
      font-size: 24rpx;
    }
    .material-title {
      margin: 36rpx 0 16rpx;
      font-weight: 600;
      font-size: 28rpx;
      .no-pass {
        text-align: right;
        .check-reason {
          margin-top: 6rpx;
          color: #4378ff;
          font-size: 24rpx;
        }
      }
    }
    .tips {
      margin-bottom: 24rpx;
      line-height: 38rpx;
      font-size: 22rpx;
      color: #ff0000;
    }
    .detail-contract-file {
      font-weight: 400;
      font-size: 24rpx;
      color: #ff853f;
      margin-top: 16rpx;
      &.info {
        color: #999999;
      }
    }
  }
  .section-line {
    padding-bottom: 28rpx;
    border-bottom: 2rpx solid #eee;
  }
}
</style>

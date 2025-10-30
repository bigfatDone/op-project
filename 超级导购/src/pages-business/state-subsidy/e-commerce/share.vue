<template>
  <div class="subsidy-share safe-padding-bottom">
    <ZhengfubutieBgBoxEc activityColor="#899ef6" activityImage="MTDS/sale-tool-frontend/images/pages-business/zhengfubutie/bg-ec.jpg">
      <div>
        <view class="subsidy-share__success">
          <div class="icon op-flex-x-center">
            <u-icon name="checkmark-circle-fill" color="#38AB00" size="80rpx"></u-icon>
          </div>
          <div class="subsidy-share__success-text op-flex-x-center">信息登记成功</div>
        </view>
        <view class="subsidy-share__content">
          <view class="op-flex-y-center op-flex-between">
            <view class="subsidy-share__title">客户：</view>
            <view class="subsidy-share__text">{{ subsidyOrderInfo.customerName }}</view>
          </view>
          <view class="subsidy-share__line"></view>
          <view class="op-flex-y-center op-flex-between">
            <view class="subsidy-share__title">手机号：</view>
            <view class="subsidy-share__text">{{ subsidyOrderInfo.customerTel }}</view>
          </view>
          <view class="subsidy-share__line"></view>
          <view class="op-flex-y-center op-flex-between">
            <view class="subsidy-share__title">金额合计为：</view>
            <view class="subsidy-share__text subsidy-share__text--total">￥{{ getAmountThousands(subsidyOrderInfo.totalAmount) }}</view>
          </view>
          <view class="subsidy-share__line"></view>
          <view class="op-flex-y-center op-flex-between">
            <view class="subsidy-share__title">付款时间：</view>
            <view class="subsidy-share__text">
              {{ (subsidyOrderInfo.purchaseOrderCo && formatDate(subsidyOrderInfo.purchaseOrderCo.payTime, 'yyyy/MM/dd HH:mm:ss')) || '' }}
            </view>
          </view>
        </view>
        <view class="subsidy-share__tips">待总部审核</view>
      </div>
    </ZhengfubutieBgBoxEc>
  </div>
</template>
<script>
import { getAmountThousands, formatDate } from '@/utils/tools'
import { stateSubsidyShare } from '@/pages-business/static/stateSubsidy'
import ZhengfubutieBgBoxEc from '../components/bg-box-ec.vue'

export default {
  components: {
    ZhengfubutieBgBoxEc
  },
  data() {
    return {
      // 补贴单ID
      subsidyOrderId: '',
      // 补贴单详情
      subsidyOrderInfo: {
        customerName: '',
        customerTel: '',
        totalAmount: 0
      }
    }
  },
  methods: {
    getAmountThousands,
    formatDate,
    stateSubsidyShare,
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
    },
    // 发起C端分享
    handleShare() {
      stateSubsidyShare({ subsidyOrderId: this.subsidyOrderId })
    }
  },
  onLoad({ subsidyOrderId }) {
    this.subsidyOrderId = subsidyOrderId
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
.subsidy-share {
  .subsidy-share__success {
    padding-top: 77rpx;
    padding-bottom: 60rpx;
  }
  .subsidy-share__success-text {
    line-height: 50rpx;
    font-size: 36rpx;
    color: #52c41a;
    margin-top: 16rpx;
  }
  .subsidy-share__content {
    padding: 0 130rpx;
  }
  .subsidy-share__line {
    height: 1rpx;
    background: #eee;
    margin: 12rpx 0;
  }
  .subsidy-share__title {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
  }
  .subsidy-share__text {
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    text-align: right;
    &--total {
      font-weight: 600;
      font-size: 36rpx;
      color: #ff630a;
    }
  }
  .subsidy-share__tips {
    padding: 114rpx 0 230rpx;
    font-size: 32rpx;
    font-weight: 600;
    color: #4378ff;
    text-align: center;
  }
  .subsidy-share__footer {
    padding: 97rpx 95rpx 200rpx;
  }
  .subsidy-share__footer-submit {
    line-height: 90rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 45rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
</style>

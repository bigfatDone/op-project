<template>
  <div class="subsidy-share safe-padding-bottom" :style="activityBgRgba">
    <ZhengfubutieBgBox :activityImage="activityInfo.activityImage">
      <div class="op-p-lg op-bg-fff" style="border-radius: 16rpx">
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
        </view>
        <view class="subsidy-share__footer">
          <div class="subsidy-share__footer-submit" :style="{ backgroundColor: activityColor }" @click="handleShare">
            {{ activityType === 'activity_pos' ? '点击转发给客户签约-POS机支付' : '点击转发给客户支付' }}
          </div>
        </view>
      </div>
    </ZhengfubutieBgBox>
  </div>
</template>
<script>
import { getAmountThousands, objectToStyle } from '@/utils/tools'
import { stateSubsidyShare, hexToRgb } from '@/pages-business/static/stateSubsidy'
import ZhengfubutieBgBox from './components/bg-box.vue'

export default {
  components: {
    ZhengfubutieBgBox
  },
  data() {
    return {
      activityId: '',
      // 补贴活动详情
      activityInfo: {},
      // 活动主题颜色
      activityColor: '#4378FF',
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
  computed: {
    // 活动背景颜色
    activityBgRgba() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: `rgba(${r},${g},${b}, 0.1)`
      })
    },
    // 活动类型
    activityType() {
      return this.activityInfo?.activityType || ''
    }
  },
  methods: {
    getAmountThousands,
    stateSubsidyShare,
    // 获取国补活动详细信息
    async getSubsidyActivityInfo(activityId) {
      if (!activityId) {
        return
      }
      const { status, message, data } = await this.$http(
        'stateSubsidy/getSubsidyActivityInfo',
        { id: activityId },
        {
          loading: '正在加载活动详情',
          hasToast: false
        }
      )
      if (!status) {
        this.$Toast(message || '类目字典获取失败')
        return
      }
      this.activityInfo = data
      // 主题颜色
      this.activityColor = data?.activityColor || '#4378FF'
    },
    // 获取补贴单详情
    async getSubsidyOrderInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('补贴单ID异常')
        this.$back()
        return
      }
      const { status, data, message } = await this.$http(
        'stateSubsidy/getSubsidyOrderInfo',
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
      stateSubsidyShare({ subsidyOrderId: this.subsidyOrderId, activityId: this.activityId, shareTitle: '贴补活动，以旧换新' })
    }
  },
  onLoad({ subsidyOrderId, activityId }) {
    this.activityId = activityId
    this.subsidyOrderId = subsidyOrderId
    this.getSubsidyActivityInfo(activityId)
    this.getSubsidyOrderInfo()
  }
}
</script>
<style lang="scss" scoped>
.subsidy-share {
  min-height: 100vh;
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
  .subsidy-share__footer {
    padding: 97rpx 0 200rpx;
    text-align: center;
  }
  .subsidy-share__footer-submit {
    display: inline-block;
    padding: 0 50rpx;
    line-height: 90rpx;
    color: #fff;
    background: #4378ff;
    border-radius: 45rpx;
    font-size: 32rpx;
    text-align: center;
  }
}
</style>

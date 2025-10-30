<template>
  <view class="subsidy-pos-pay safe-padding-bottom">
    <view class="header-container">
      <sl-navbar title="订单退款码" :showSearchBtn="false" type="dark" :transparentBg="true" :fixed="true"></sl-navbar>
    </view>

    <view class="content-container">
      <view class="qrcode-card">
        <view class="qrcode-wrapper">
          <canvas v-show="loadingStatus === 'success'" class="qrcode-img" canvas-id="qrcode"></canvas>
          <view v-if="loadingStatus === 'loading'" class="qrcode-img op-flex op-flex-xy-center">
            <sl-loading v-model="loadingStatus" text="正在加载二维码" backgroundColor="transparent" scale="0.8"></sl-loading>
          </view>
          <view v-else-if="loadingStatus === 'error'" class="qrcode-img op-flex op-flex-xy-center">
            <view>
              <view>二维码生成错误</view>
              <view class="qrcode-error-btn op-m-t-10" @click="getPayInfo()">重新生成</view>
            </view>
          </view>
        </view>
      </view>

      <view class="scan-guide op-m-t-lg">
        <view class="guide-section">
          <view class="guide-title">1、有国补POS机扫码方式</view>
          <view class="guide-step">第一步：使用国补POS机扫码，完成退款操作</view>
        </view>

        <view class="guide-section-line"></view>

        <view class="guide-section">
          <view class="guide-title">2、无国补POS机扫码方式</view>
          <view class="guide-step">第一步：员工使用手机登录银联小U</view>
          <view class="guide-step">第二步：使用欧派银联小U账号扫码完成退款操作</view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import UQRCode from 'uqrcodejs'
import { objectToStyle } from '@/utils/tools'
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
export default {
  data() {
    return {
      // 补贴活动详情
      activityInfo: {},
      // 活动主题颜色
      activityColor: '#4378FF',
      // 补贴单ID
      subsidyOrderId: '',
      posPayUrl: '', // 二维码内容
      // 补贴单详情
      subsidyOrderInfo: {
        customerName: '',
        customerTel: '',
        totalAmount: 0,
        payQrcode: '', // 支付二维码
        orderNo: '' // 订单编号
      },
      // 页面加载状态
      loadingStatus: 'loading'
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
    // 获取退款信息
    async getRefundInfo() {
      if (!this.subsidyOrderId) {
        this.$Toast('支付订单ID错误')
        return
      }

      this.loadingStatus = 'loading'
      const { status, message, data } = await this.$http(
        'stateSubsidy/subsidyOrderRefundStart',
        {
          id: this.subsidyOrderId
        },
        { loading: true }
      )

      if (!status) {
        this.$Toast(message || '退款异常')
        this.loadingStatus = 'error'
        return
      }

      if (!data) {
        this.$Toast('退款链接为空')
        this.loadingStatus = 'error'
        return
      }

      // 生成二维码
      this.createQrcode(data)
    },
    // 创建二维码
    createQrcode(posPayUrl) {
      this.loadingStatus = 'loading'
      this.$nextTick(() => {
        // 获取uQRCode实例
        const qr = new UQRCode()
        // 设置二维码内容
        qr.data = posPayUrl
        // 设置二维码大小，必须与canvas设置的宽高一致
        qr.size = 180
        // 调用制作二维码方法
        qr.make()
        // 获取canvas上下文
        // 设置uQRCode实例的canvas上下文
        qr.canvasContext = uni.createCanvasContext('qrcode', this)
        // 调用绘制方法将二维码图案绘制到canvas上
        qr.drawCanvas()
          .then(() => {
            this.loadingStatus = 'success'
          })
          .catch(() => {
            this.loadingStatus = 'error'
          })
      })
    }
  },
  onLoad({ subsidyOrderId, posPayUrl }) {
    this.subsidyOrderId = subsidyOrderId
    this.posPayUrl = posPayUrl
    // 如果parma中有posPayUrl，则直接生成二维码
    if (this.posPayUrl) {
      this.createQrcode(posPayUrl)
    } else {
      // 查询退款信息并生成二维码
      this.getRefundInfo()
    }
  }
}
</script>
<style lang="scss" scoped>
.subsidy-pos-pay {
  min-height: 100vh;
  position: relative;

  .header-container {
    position: relative;
    top: 0;
    width: 100%;
    height: 500rpx;
    overflow: hidden;
    &::after {
      content: '';
      position: absolute;
      z-index: 1;
      top: -300rpx;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: #4378ff;
      border-radius: 999rpx;
      transform: scale(2);
    }
  }

  .content-container {
    padding: 24rpx;
    position: absolute;
    top: 160rpx;
    z-index: 10;
    width: 100%;
    box-sizing: border-box;
  }

  .qrcode-card {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 50rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;

    .qrcode-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      background-image: linear-gradient(0deg, #fafafa 0%, #ebf1ff 100%);
      padding: 26rpx;
      border-radius: 24rpx;
      box-sizing: border-box;

      .qrcode-img {
        width: 180px;
        height: 180px;
        color: #ccc;
        font-size: 28rpx;
      }
      .qrcode-error-btn {
        color: #4378ff;
        text-align: center;
      }
    }
  }

  .scan-guide {
    background-color: #ffffff;
    border-radius: 16rpx;
    padding: 45rpx 24rpx;

    .guide-section {
      margin-bottom: 30rpx;

      &:last-child {
        margin-bottom: 0;
      }

      .guide-title {
        font-size: 34rpx;
        font-weight: 500;
        color: #333;
        margin-bottom: 16rpx;
      }

      .guide-step {
        font-size: 28rpx;
        color: #333;
        line-height: 1.6;
        margin-bottom: 10rpx;
      }
    }
    .guide-section-line {
      height: 1rpx;
      background: #eeeeee;
      margin: 24rpx 0;
    }
  }
}
</style>

<template>
  <div class="main">
    <div v-if="detail">
      <div class="activity-name">
        <img class="activity-icon" :src="imgList[0]" />
        {{ detail.activityName }}
      </div>
      <div class="goods-order card">
        <div class="title">{{ detail.simpleProductOrderVo.buyTypeName }}</div>
        <div class="goods-info">
          <img class="goods-image" :src="`${imgAddr}/${detail.simpleProductOrderVo.goodsPicture}`" mode="aspectFit" />
          <div class="right">
            <div class="name-price">
              <span class="name">{{ detail.simpleProductOrderVo.productName }}</span>
              <span class="price">
                <span class="unit">¥</span>
                {{ detail.simpleProductOrderVo.totalMoney }}
              </span>
            </div>
            <div class="brand-num">
              <span class="brand">{{ detail.simpleProductOrderVo.brandName }}{{ detail.simpleProductOrderVo.categoryName }}</span>
              <span class="num">x{{ detail.simpleProductOrderVo.buyAmount }}</span>
            </div>
          </div>
        </div>
        <div v-if="!showQrcode" class="order">
          <div class="cell">订单状态：{{ detail.orderStatusName }}</div>
          <div class="cell">
            核销有效期：{{ formatDate(detail.simpleProductOrderVo.validStartDate, 'yyyy/MM/dd') }}-{{
              formatDate(detail.simpleProductOrderVo.validEndDate, 'yyyy/MM/dd')
            }}
          </div>
          <template v-if="detail.simpleProductOrderVo.verificationDate">
            <div class="cell">核销人：{{ detail.simpleProductOrderVo.verificationGuideName }}</div>
            <div class="cell">核销时间：{{ detail.simpleProductOrderVo.verificationDate }}</div>
          </template>
        </div>
        <div v-else class="qrcode">
          <canvas canvas-id="qrcode" class="qrcode-img"></canvas>
          <div class="text">
            订单状态：
            <span class="status">{{ detail.orderStatusName }}</span>
          </div>
          <div class="text">
            核销有效期：{{ formatDate(detail.simpleProductOrderVo.validStartDate, 'yyyy/MM/dd') }}-{{
              formatDate(detail.simpleProductOrderVo.validEndDate, 'yyyy/MM/dd')
            }}
          </div>
        </div>
      </div>
      <div class="card">
        <div class="title">联系导购</div>
        <div class="row">导购姓名：{{ detail.simpleProductOrderVo.belongName }}</div>
        <div class="row">商场名称：{{ detail.simpleProductOrderVo.orgName }}</div>
        <div class="row">
          导购电话：
          <span class="phone">
            <CallPhoneNumber color="#F49712" font-size="28rpx" :phone="detail.simpleProductOrderVo.belongMobile"></CallPhoneNumber>
          </span>
        </div>
      </div>
      <div class="card" v-if="['待发货', '已发货'].includes(detail.orderStatusName)">
        <div class="title">物流信息</div>
        <div class="row">订单状态：{{ detail.orderStatusName }}</div>
        <div class="row" v-if="detail.simpleProductOrderVo.logisticsCompany">
          物流公司：{{ detail.simpleProductOrderVo.logisticsCompany }}
        </div>
        <div class="row" v-if="detail.simpleProductOrderVo.logisticsNo">物流编号：{{ detail.simpleProductOrderVo.logisticsNo }}</div>
        <div class="row">收件人：{{ detail.simpleProductOrderVo.consigneeName || '暂无' }}</div>
        <div class="row">手机号码：{{ detail.simpleProductOrderVo.consigneeMobile || '暂无' }}</div>
        <div class="row">收货地址：{{ detail.simpleProductOrderVo.consigneeAddress || '暂无' }}</div>
      </div>
      <div class="card">
        <div class="title">订单信息</div>
        <div class="row" @click="copy(detail.simpleProductOrderVo.orderNo)">
          订单编号：{{ detail.simpleProductOrderVo.orderNo }}
          <span class="copy">复制</span>
        </div>
        <div class="row">
          {{ detail.simpleProductOrderVo.buyType === 6 ? '领取' : '下单' }}时间：{{ detail.simpleProductOrderVo.settleDate }}
        </div>
        <div class="row" v-if="detail.simpleProductOrderVo.payDate && detail.simpleProductOrderVo.buyType !== 6">
          支付时间：{{ detail.simpleProductOrderVo.payDate }}
        </div>
        <div class="row" v-if="detail.simpleProductOrderVo.buyType !== 6">支付商户：{{ detail.simpleProductOrderVo.merchantName }}</div>
      </div>
    </div>
    <div v-else class="loading-box">
      <u-loadmore v-if="isLoading" status="loading" loading-text="努力加载中" bgColor="transparent" />
      <div v-if="isError" style="height: 200rpx; text-align: center;line-height: 200rpx;">暂无数据</div>
    </div>
  </div>
</template>

<script>
import UQRCode from 'uqrcodejs'
import CallPhoneNumber from '@/pages-activity/components/CallPhoneNumber'
import env from '@/utils/env'
import { formatDate } from '@/utils/tools'
import { handleCopy } from '@/utils/uniapi'
export default {
  name: 'MyOrderDetail',
  components: {
    CallPhoneNumber
  },
  data() {
    return {
      isCheck: true,
      imgList: [`${env.ossCdnUrl}/oppeinAI/32lovehome/promotionTools/user/activity-icon.png`],
      imgAddr: env.ossCdnUrl,
      detail: null,
      isLoading: true,
      isError: false
    }
  },
  computed: {
    showQrcode() {
      return this.detail && ['待核销', '待使用', '拼团中', '已成团'].includes(this.detail.orderStatusName)
    }
  },
  onLoad(query) {
    this.initStart(query)
  },
  methods: {
    formatDate,
    async initStart(query) {
      await this.getDetail(query.orderId)
      if (this.showQrcode) {
        this.createQrcode()
      }
    },
    copy(orderNo) {
      handleCopy(orderNo)
    },
    // 核销二维码参数
    getQrCodeData(detail) {
      const params = {}
      switch (detail.simpleProductOrderVo.buyTypeName) {
        case '购卡':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.activityCardId = detail.simpleProductOrderVo.goodsId
          params.type = 'sellCard'
        case '直播下订':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'live'
        case '限时抢购':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'seckill'
        case '秒杀':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'assistantSeckill'
        case '抽奖':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'lottery'
        case '拼团':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'group'
        case '优惠券':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'coupon'
      }
      return params
    },
    createQrcode() {
      // 获取uQRCode实例
      const qr = new UQRCode()
      // 设置二维码内容
      const data = this.getQrCodeData(this.detail)
      qr.data = JSON.stringify(data)
      // 设置二维码大小，必须与canvas设置的宽高一致
      qr.size = 143
      // 调用制作二维码方法
      qr.make()
      // 获取canvas上下文
      const canvasContext = uni.createCanvasContext('qrcode', this)
      // 设置uQRCode实例的canvas上下文
      qr.canvasContext = canvasContext
      // 调用绘制方法将二维码图案绘制到canvas上
      qr.drawCanvas()
    },
    async getDetail(id) {
      this.isError = false
      const { status, data, message } = await this.$http('customer/getOrderInfoById', {
        productOrderId: id
      })
      this.isLoading = false
      if (!status) {
        this.isError = true
        return this.$Toast(message || '加载失败')
      }
      this.detail = data
      console.log(this.detail.simpleProductOrderVo.buyTypeName)
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f2f3f5;
  min-height: 100vh;
  overflow: hidden;
  padding-bottom: 60rpx;
}
.activity-name {
  margin: 17rpx 12rpx;
  border-radius: 25rpx;
  background: #ffffff;
  padding: 20rpx 25rpx;
  font-weight: bold;
  font-size: 32rpx;
  display: flex;
  align-items: center;
  .activity-icon {
    width: 33rpx;
    height: 33rpx;
    margin-right: 9rpx;
  }
}
.card {
  margin: 0 12rpx 17rpx 12rpx;
  background: #ffffff;
  border-radius: 25rpx;
  padding: 29rpx 27rpx 41rpx 27rpx;
  .title {
    font-size: 32rpx;
    font-weight: bold;
    margin-bottom: 20rpx;
  }
  .row {
    font-size: 28rpx;
    margin-bottom: 10rpx;
    display: flex;
    align-items: center;
  }
  .row:last-child {
    margin-bottom: 0;
  }
  .phone {
    color: #f49712;
  }
  .copy {
    width: 44rpx;
    height: 25rpx;
    line-height: 25rpx;
    border: 1px solid #f49712;
    border-radius: 5rpx;
    font-size: 17rpx;
    font-weight: bold;
    color: #f49712;
    margin-left: 15rpx;
    text-align: center;
  }
}
.goods-order {
  .goods-info {
    display: flex;
    align-items: center;
    padding-bottom: 26rpx;
    border-bottom: 1px dashed #bdbdbd;
    margin-bottom: 26rpx;
    .right {
      flex: 1;
      .name-price,
      .brand-num {
        display: flex;
        justify-content: space-between;
        padding-right: 24rpx;
      }
      .name-price {
        margin-bottom: 8rpx;
      }
      .name {
        font-size: 30rpx;
        font-weight: bold;
      }
      .price {
        font-size: 33rpx;
        color: #ea3e43;
        .unit {
          font-size: 25rpx;
        }
      }
      .brand {
        display: flex;
        align-items: center;
        padding: 0 17rpx;
        background: #fdf3e5;
        color: #ee8b43;
        font-size: 25rpx;
      }
      .num {
        font-size: 33rpx;
        color: #6b6b6b;
      }
    }
    .goods-image {
      width: 130rpx;
      height: 130rpx;
      background: #8e8d8d;
      border-radius: 25rpx;
      margin-right: 27rpx;
    }
  }
  .order {
    .cell {
      font-size: 26rpx;
      margin-bottom: 10rpx;
    }
    .cell:last-child {
      margin-bottom: 0;
    }
  }
  .qrcode {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    .qrcode-img {
      width: 143px;
      height: 143px;
      margin-top: 29rpx;
      margin-bottom: 53rpx;
    }
    .text {
      font-size: 26rpx;
      margin-bottom: 20rpx;
      .status {
        color: #f49712;
      }
    }
    .text:last-child {
      margin-bottom: 0;
    }
  }
}
.loading-box {
  padding-top: 40rpx;
}
</style>

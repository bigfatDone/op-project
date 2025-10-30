<template>
  <div class="main">
    <u-navbar
      title="订单详情"
      title-color="#fff"
      back-icon-color="#ffffff"
      :border-bottom="false"
      :background="{
        background: '#3C3C3C'
      }"
      autoBack
    ></u-navbar>
    <div class="customer-info">
      <span>
        客户：{{
          activityCustomerInfo.businessUserAchievementUserInfoVO.userName ||
          activityCustomerInfo.businessUserAchievementUserInfoVO.userNickname
        }}
      </span>
      <div @click="call()">
        {{ activityCustomerInfo.businessUserAchievementUserInfoVO.userMobile }}
        <div class="phone-img"><img class="phone-icon" :src="imgList[1]" /></div>
      </div>
    </div>
    <div class="title">{{ activityOrderDetail.simpleProductOrderVo.buyTypeName }}</div>
    <div class="good-info" @click="goProductDetail">
      <div class="top">
        <img class="good-image" :src="`${imgAddr}/${activityOrderDetail.simpleProductOrderVo.goodsPicture}`" mode="aspectFit" />
        <div class="right">
          <div class="row">
            <span class="name">{{ activityOrderDetail.simpleProductOrderVo.productName }}</span>
            <span class="price">¥{{ activityOrderDetail.simpleProductOrderVo.totalMoney }}</span>
          </div>
          <div class="row">
            <span class="brand">
              {{ activityOrderDetail.simpleProductOrderVo.brandName }}{{ activityOrderDetail.simpleProductOrderVo.categoryName }}
            </span>
            <span class="num">x{{ activityOrderDetail.simpleProductOrderVo.buyAmount }}</span>
          </div>
          <div class="activity-name">
            <img :src="imgList[0]" />
            {{ activityInfo.name }}
          </div>
        </div>
      </div>
      <div class="bottom">
        <template v-if="!showQrcode">
          <div>订单状态：{{ activityOrderDetail.orderStatusName }}</div>
          <div>
            核销有效期：{{ formatDate(activityOrderDetail.simpleProductOrderVo.validStartDate, 'yyyy-MM-dd') }} 至
            {{ formatDate(activityOrderDetail.simpleProductOrderVo.validEndDate, 'yyyy-MM-dd') }}
          </div>
          <template v-if="activityOrderDetail.simpleProductOrderVo.verificationDate">
            <div>核销人：{{ activityOrderDetail.simpleProductOrderVo.verificationGuideName }}</div>
            <div>核销时间：{{ activityOrderDetail.simpleProductOrderVo.verificationDate }}</div>
          </template>
        </template>
        <template v-else>
          <div class="qrcode">
            <canvas canvas-id="qrcode" class="qrcode-img"></canvas>
            <div class="text">
              订单状态：
              <span class="status">{{ activityOrderDetail.orderStatusName }}</span>
            </div>
            <div class="text">
              核销有效期：{{ formatDate(activityOrderDetail.simpleProductOrderVo.validStartDate, 'yyyy-MM-dd') }} 至
              {{ formatDate(activityOrderDetail.simpleProductOrderVo.validEndDate, 'yyyy-MM-dd') }}
            </div>
          </div>
        </template>
      </div>
    </div>
    <div class="title">联系导购</div>
    <div class="guide-card">
      <div class="cell">导购姓名：{{ activityOrderDetail.simpleProductOrderVo.belongName }}</div>
      <div class="cell">商场名称：{{ activityOrderDetail.simpleProductOrderVo.orgName }}</div>
      <div class="cell">
        导购电话：
        <span class="phone">
          <CallPhoneNumber
            font-size="28rpx"
            color="#2EC171"
            :phone="activityOrderDetail.simpleProductOrderVo.belongMobile"
          ></CallPhoneNumber>
        </span>
      </div>
    </div>
    <template v-if="['待发货', '已发货'].includes(activityOrderDetail.orderStatusName)">
      <div class="title">物流信息</div>
      <div class="guide-card">
        <div class="cell">订单状态：{{ activityOrderDetail.orderStatusName }}</div>
        <div class="cell" v-if="activityOrderDetail.simpleProductOrderVo.logisticsCompany">
          物流公司：{{ activityOrderDetail.simpleProductOrderVo.logisticsCompany }}
        </div>
        <div class="cell" v-if="activityOrderDetail.simpleProductOrderVo.logisticsNo">
          物流编号：{{ activityOrderDetail.simpleProductOrderVo.logisticsNo }}
        </div>
        <div class="cell">收件人：{{ activityOrderDetail.simpleProductOrderVo.consigneeName }}</div>
        <div class="cell">手机号码：{{ activityOrderDetail.simpleProductOrderVo.consigneeMobile }}</div>
        <div class="cell">收货地址：{{ activityOrderDetail.simpleProductOrderVo.consigneeAddress }}</div>
      </div>
    </template>
    <div class="title">订单信息</div>
    <div class="order-card">
      <div class="cell">
        订单编号：{{ activityOrderDetail.simpleProductOrderVo.orderNo }}
        <span class="copy" @click="copy()">复制</span>
      </div>
      <div class="cell">
        {{ activityOrderDetail.simpleProductOrderVo.buyType === 6 ? '领取' : '下单' }}时间：{{
          activityOrderDetail.simpleProductOrderVo.settleDate
        }}
      </div>
      <div class="cell" v-if="activityOrderDetail.simpleProductOrderVo.payDate && activityOrderDetail.simpleProductOrderVo.buyType !== 6">
        支付时间：{{ activityOrderDetail.simpleProductOrderVo.payDate }}
      </div>
      <div
        class="cell"
        v-if="activityOrderDetail.simpleProductOrderVo.merchantName && activityOrderDetail.simpleProductOrderVo.buyType !== 6"
      >
        支付商户：{{ activityOrderDetail.simpleProductOrderVo.merchantName }}
      </div>
    </div>
  </div>
</template>

<script>
import UQRCode from 'uqrcodejs'
import CallPhoneNumber from '@/pages-activity/components/CallPhoneNumber'
import { handlePath, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'
import env from '@/utils/env'

export default {
  name: 'OrderDetail',
  components: {
    CallPhoneNumber
  },
  data() {
    return {
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/activity-icon.png', 750, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/customer/phone.png', 750, true)
      ],
      imgAddr: env.ossUrl
    }
  },
  computed: {
    ...mapGetters(['activityInfo', 'activityOrderDetail', 'activityCustomerInfo']),
    showQrcode() {
      return ['待核销', '待使用', '拼团中', '已成团'].includes(this.activityOrderDetail.orderStatusName)
    }
  },
  mounted() {
    if (this.showQrcode) {
      this.createQrcode()
    }
  },
  methods: {
    formatDate,
    copy() {
      uni.setClipboardData({
        data: this.activityOrderDetail.simpleProductOrderVo.orderNo
      })
    },
    call() {
      uni.makePhoneCall({
        phoneNumber: this.activityCustomerInfo.businessUserAchievementUserInfoVO.userMobile
      })
    },

    // 核销二维码参数
    getQrCodeData(detail) {
      const params = {}
      switch (detail.simpleProductOrderVo.buyTypeName) {
        case '购卡':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.activityCardId = detail.simpleProductOrderVo.goodsId
          params.type = 'sellCard'
          break
        case '直播下订':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'live'
          break
        case '限时抢购':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'seckill'
          break
        case '秒杀':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'assistantSeckill'
          break
        case '抽奖':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'lottery'
          break
        case '拼团':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'group'
          break
        case '优惠券':
          params.id = detail.simpleProductOrderVo.orderItemId
          params.type = 'coupon'
          break
        default:
          break
      }
      return params
    },
    createQrcode() {
      // 获取uQRCode实例
      const qr = new UQRCode()
      // 设置二维码内容
      const data = this.getQrCodeData(this.activityOrderDetail)
      qr.data = JSON.stringify(data)
      // 设置二维码大小，必须与canvas设置的宽高一致
      qr.size = 143
      // 调用制作二维码方法
      qr.make()
      // 获取canvas上下文
      // 设置uQRCode实例的canvas上下文
      qr.canvasContext = uni.createCanvasContext('qrcode', this)
      // 调用绘制方法将二维码图案绘制到canvas上
      qr.drawCanvas()
    },
    goProductDetail() {
      if (this.activityOrderDetail.simpleProductOrderVo.buyType !== 6) {
        return
      }
      // this.$jumpTo({})
      // uni.navigateTo({
      //   url: '/pages/promotionTools/user/home/CouponDetail',
      //   query: { id: this.activityOrderDetail.simpleProductOrderVo.activityCouponId, noBtn: true }
      // })
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  padding: 148rpx 30rpx 30rpx;
  background: #f2f3f5;
  min-height: 100vh;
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
.customer-info {
  background: #ffffff;
  display: flex;
  justify-content: space-between;
  border-radius: 16rpx;
  align-items: center;
  padding: 26rpx 30rpx;
  color: #6b6b6b;
  font-size: 30rpx;
  margin-bottom: 36rpx;
  > div {
    display: flex;
    align-items: center;
  }
}
.title {
  color: #333333;
  font-size: 30rpx;
  padding-left: 30rpx;
  margin-bottom: 16rpx;
  font-weight: 600;
}
.good-info {
  background: #ffffff;
  border-radius: 16rpx;
  margin-bottom: 35rpx;
  .top {
    display: flex;
    padding: 37rpx 37rpx 35rpx 30rpx;
    .good-image {
      width: 179rpx;
      height: 179rpx;
      border-radius: 16rpx;
    }
    .right {
      margin-left: 25rpx;
      flex: 1;
      .row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .name {
          font-weight: bold;
          color: #131313;
          font-size: 30rpx;
        }
        .price {
          font-weight: 600;
          color: #ea3e43;
          font-size: 36rpx;
        }
        .brand {
          padding: 0 15rpx;
          font-size: 24rpx;
          color: #ee8b43;
          background: #fdf3e5;
          text-align: center;
        }
        .num {
          color: #6b6b6b;
          font-size: 28rpx;
        }
      }
      .activity-name {
        display: flex;
        color: #6b6b6b;
        font-size: 25rpx;
        align-items: center;
        margin-top: 36rpx;
        font-weight: bold;
        img {
          width: 26rpx;
          height: 25rpx;
          margin-right: 6rpx;
        }
      }
    }
  }
  .bottom {
    margin: 0 25rpx;
    border-top: 1px solid #d7d6d6;
    padding-bottom: 27rpx;
    padding-top: 24rpx;
    > div {
      font-size: 25rpx;
      color: #6b6b6b;
      margin-bottom: 12rpx;
    }
  }
}
.guide-card,
.order-card {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 53rpx 0 33rpx 28rpx;
  margin-bottom: 36rpx;
  .cell {
    margin-bottom: 16rpx;
    color: #6b6b6b;
    font-size: 28rpx;
    .copy {
      margin-left: 27rpx;
      padding: 0 5rpx;
      border: 1px solid #fd6106;
      border-radius: 8rpx;
      font-size: 22rpx;
      color: #fd6106;
    }
    .phone {
      color: #2ec171;
    }
  }
}
.phone-img {
  width: 63rpx;
  height: 63rpx;
  border: 2px solid #2ec171;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  margin-left: 15rpx;
  .phone-icon {
    width: 33rpx;
    height: 33rpx;
  }
}
</style>

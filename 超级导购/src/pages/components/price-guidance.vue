<template>
  <view>
    <u-popup :show="isShow" closeable :closeOnClickOverlay="false" :zoom="false" mode="center" round="6" @close="closePopup">
      <view class="op-text-center op-m-40 price_dialog">
        <view class="op-m-t-30 op-font-36 price_dialog-title">{{ params.title || '温馨提示' }}</view>
        <view class="op-m-t-30 op-font-28">{{ params.content || '' }}</view>
        <view class="price_dialog-img">
          <u--image :src="params.imgSrc" width="320rpx" height="320rpx"></u--image>
        </view>
        <view class="op-m-t-30 op-font-24 op-color-999">扫描二维码加入群聊</view>
        <view class="op-m-t-20 op-font-24 price_dialog-tip">可点击查看操作指引按钮或扫码进入答疑咨询</view>
        <view class="op-m-t-60 op-font-36 op-color-fff">
          <div class="price_dialog-btn" @click="toGuidance">{{ params.btnTxt || '查看操作指引' }}</div>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import env from '@/utils/env'
export default {
  prop: {
    popupData: {
      type: Object,
      default: {}
    }
  },
  data() {
    return {
      isShow: false,
      params: {
        title: '温馨提示',
        content: '商场未维护价格或套餐，请联系本商场系统管理员在mtds后台维护本商场价格及套餐',
        imgSrc: `${env.ossUrl}/MTDS/sale-tool-frontend/images/quotation/QRCode.png`,
        btnTxt: '查看操作指引'
      }
    }
  },
  methods: {
    async initPopup(route, options = {}) {
      this.$showLoading('正在检查本商场价格...')
      const jumpRoute = options?.jumpRoute || null
      const params = { title: options.title }
      if (route === 'price-book') {
        this.params.content = '商场未维护价格，请联系本商场系统管理员在mtds后台维护本商场价格'
      }
      const { status, data } = await this.$http('priceBook/VerifyPriceAndPromotion', {
        type: route === 'price-book' ? 'priceBook' : 'quotation'
      })
      this.$hideLoading()
      if (!status) {
        return
      }
      if (!data) {
        this.isShow = true
      } else if (jumpRoute || route === 'price-book') {
        this.$jumpTo({ name: route, params })
        return
      }
    },
    closePopup() {
      this.isShow = false
    },
    toGuidance() {
      this.isShow = false
      this.$jumpTo({
        name: 'h5',
        params: {
          title: '操作指引',
          page: encodeURIComponent(`https://mp.weixin.qq.com/s/70Xr5C8ig_YGw6TI12A5ng`)
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.price_dialog {
  width: 640rpx;
  &-title {
    font-weight: 600;
  }
  &-img {
    width: 320rpx;
    height: 320rpx;
    margin: 60rpx auto 0;
  }
  &-tip {
    color: red;
  }
  &-btn {
    padding-top: 40rpx;
    padding-bottom: 40rpx;
    border-radius: 60rpx;
    background-color: #4378ff;
  }
}
</style>

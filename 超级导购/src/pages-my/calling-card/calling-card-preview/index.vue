<template>
  <view class="calling-card__container" :style="bgStyle">
    <u-navbar title=" " :fixed="true" :placeholder="true" leftIconColor="white" bgColor="#ffffff00" @leftClick="leftClick"></u-navbar>
    <!-- 名片模板 -->
    <view class="head-container">
      <CardView :callingCardInfo="callingCardInfo" :isView="type === 'preview'" ref="CardViewRef"></CardView>
    </view>

    <!-- 名片案例、素材 -->
    <CaseModule :caseList="callingCardInfo.caseList" title="甄选案例"></CaseModule>
    <CaseModule :caseList="callingCardInfo.articleList" title="装修话题"></CaseModule>

    <view v-if="type !== 'preview'" class="float-icon op-flex-y op-flex-center op-flex-items-center" @click="handleShare">
      <sl-icon name="fenxiang4" color="#333" size="16"></sl-icon>
      分享
    </view>
    <CanvasScreenshots
      ref="canvasScreenshotsRef"
      :shareData="shareData"
      :callingCardInfo="callingCardInfo"
      @painterConfigChange="painterConfigChange"
    ></CanvasScreenshots>

    <KuPainter
      customStyle="position: absolute; left: -99999rpx;"
      :dancePalette="painterConfig.dancePalette"
      :palette="painterConfig.palette"
      :LRU="true"
      @didShow="handleDidShow"
      @imgOK="handleImgOk"
      @imgErr="handleImgErr"
      scaleRatio="3"
    />
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { makePhoneCall } from '@/utils/uniapi'
import { DEFAULT_HEAD, DEFAULT_QRCODE } from '@/utils/_var'
import { handlePath, objectToStyle } from '@/utils/tools'
import env from '@/utils/env'

import CardView from '../components/card-view'
import CaseModule from '../components/case-module'
import CanvasScreenshots from '../components/canvas-screenshots'
import KuPainter from '@/root-components/ku-painter'

export default {
  components: { CardView, CaseModule, CanvasScreenshots, KuPainter },
  data() {
    return {
      ossUrl: env.ossUrl,
      // 名片信息
      callingCardInfo: {
        tmplType: 'template1', // 模板类型
        name: '',
        mobile: '',
        tel: '',
        position: '',
        address: '',
        introduction: '',
        avatar: '',
        qrcodeType: 'WECHAT',
        qrcode: '',
        wxworkQrcode: '',
        caseList: [],
        articleList: [],
        customerNum: '',
        serviceLength: '',
        orgName: '',
        orgGroupName: '欧派家居集团',
        cardShareContent: `会员积分|甄选好物\n海量案例|装修避坑\n优惠活动|直播爆品\n微信扫码|立享特权`
      },
      type: '', // 显示类型，preview: 名片预览
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    bgStyle() {
      return objectToStyle({
        backgroundImage: `url('${env.ossUrl}/MTDS/sale-tool-frontend/images/calling-card/calling-card-bg.png?t=1')`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100% auto'
      })
    },
    // 已选案例ids
    caseIds() {
      return this.callingCardInfo?.caseList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    },
    // 已选素材ids
    articleIds() {
      return this.callingCardInfo?.articleList.reduce((prev, next) => {
        prev.push(next.id)
        return prev
      }, [])
    },
    // 头像
    avatarSrc() {
      let avatarSrc = DEFAULT_HEAD
      if (this.callingCardInfo?.avatar) {
        avatarSrc = handlePath(this.callingCardInfo?.avatar)
      }
      return avatarSrc
    },
    // 二维码
    qrcodeSrc() {
      let qrcodeSrc = DEFAULT_QRCODE
      if (this.callingCardInfo?.qrcode) {
        qrcodeSrc = handlePath(this.callingCardInfo?.qrcode)
      }
      return qrcodeSrc
    },
    // 分享带的参数。
    shareData() {
      return {
        // shareType: 'callingCard',
        mtdsUserId: this?.userInfo?.id,
        saleOrgId: this?.userInfo?.orgId,
        title: this.callingCardInfo?.name ? `${this.callingCardInfo?.name}的名片信息` : '分享名片'
      }
    }
  },
  methods: {
    leftClick() {
      this.$back()
    },
    // 获取名片信息
    async getBizcard(weChatCode) {
      if (this.type === 'preview') {
        this.callingCardInfo = this.$storage.getItem('CALLING_CARD_PREVIEW_INFO')
      } else {
        let api = ''
        let params = {}
        if (this.mtdsUserId) {
          api = 'callingCard/getUserBizcard'
          params = { accountId: this.mtdsUserId }
        } else {
          api = 'callingCard/getBizcard'
        }
        const { status, data, message } = await this.$http(api, params, {
          loading: '获取名片信息...'
        })
        if (!status) {
          uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
          return
        }
        if (data) {
          Object.keys(this.callingCardInfo).forEach((item) => {
            data[item] && (this.callingCardInfo[item] = data[item])
            if (item === 'articleList') {
              this.callingCardInfo[item] = data[item].map((x) => ({ ...x, businessType: 'MATERIAL', title: x.title || x.name }))
            }
          })
        }
      }
      if (weChatCode === 'yes') {
        this.handleWeChat()
      }
    },
    // 拨打电话
    handlePhoneCall() {
      const mobile = this.callingCardInfo?.mobile
      if (!mobile) {
        return
      }
      makePhoneCall(mobile)
    },
    // 添加微信
    handleWeChat() {
      this.$refs.CardViewRef.handleWeChat()
    },
    // 名片分享
    handleShare() {
      this.$refs.canvasScreenshotsRef.show()
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.$refs.canvasScreenshotsRef.handleImgOk(data)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$refs.canvasScreenshotsRef.handleImgErr(e)
    },
    // 绘制结束
    handleDidShow() {
      this.$refs.canvasScreenshotsRef.handleDidShow()
    },
    painterConfigChange(painterConfig) {
      this.painterConfig = painterConfig
    }
  },
  async onLoad(query) {
    this.mtdsUserId = query?.userId || query?.mtdsUserId
    this.type = query?.type
    const weChatCode = query?.weChatCode || 'no'
    this.getBizcard(weChatCode)

    // 更新名片数据
    uni.$on('CALLING_CARD_SAVED', () => {
      this.getBizcard()
    })
  },
  onUnload() {
    uni.$off('CALLING_CARD_SAVED')
  }
}
</script>
<style lang="scss" scoped>
.calling-card__container {
  padding-bottom: 24rpx;
  .content-container {
    padding: 12rpx 24rpx;
    .cell-group {
      box-sizing: border-box;
      padding: 24rpx 0;
      font-size: 30rpx;
      color: #303133;
    }
    .cell-image-box {
      border: 1px solid #f2f2f2;
      background-color: #dedede;
      &.radius {
        border-radius: 100%;
      }
    }
  }
  .introduce {
    &-container {
      .info {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        line-height: 37rpx;
        margin-top: 24rpx;
      }
      .add-data {
        font-size: 25rpx;
        font-weight: 400;
        color: #4378ff;
      }
    }
  }
  .wechat-popup {
    position: relative;
    padding: 75rpx 48rpx 24rpx;
    .head {
      position: absolute;
      top: -50rpx;
      left: 50%;
      transform: translateX(-50%);
      border: 1px solid #f2f2f2;
      border-radius: 100%;
    }
    .qrcode {
      border-radius: 6rpx;
      border: 1px solid #f2f2f2;
    }
    .tips {
      font-size: 20rpx;
      font-weight: 400;
      color: #666666;
      margin-top: 24rpx;
      text-align: center;
    }
  }
  .float-icon {
    position: fixed;
    bottom: 300rpx;
    right: 10rpx;
    z-index: 1000;
    width: 110rpx;
    height: 110rpx;
    border-radius: 50%;
    background: #fff;
    font-size: 28rpx;
    color: #333;
    box-shadow: 0 4rpx 16rpx 0 #b6b6b680;
  }
}
</style>

<template>
  <view class="share-popup-panel">
    <u-popup :show="posterShow" ref="poster" mode="center" :safeAreaInsetBottom="false" bgColor="transparent">
      <view class="op-share-poster" :style="{ width: posterWidthPx }">
        <view class="op-share-poster" :style="{ width: posterWidthPx }">
          <div :style="{ width: posterWidthPx, height: posterHeight }">
            <image class="poster-img flipOutY" :src="shareBg" :style="{ width: posterWidthPx, height: posterHeightPx }"></image>
            <image :src="qrcodeUrl" mode="widthFix" style="height: 150rpx" class="img-qrcode"></image>
          </div>
          <div class="speech-panel op-p-lg">
            <div class="title">&nbsp;&nbsp;分享话术&nbsp;&nbsp;&nbsp;</div>
            <text class="text">{{ shareSpeech }}</text>
            <div v-if="shareSpeech" class="save-and-copy-btn" @click="saveDrawAndSpeech">
              <image class="poster-img flipOutY" mode="widthFix" :src="posterCopySpeechUrl"></image>
            </div>
          </div>
          <div class="btn-group" @click="cancelPoster">
            <div class="post-cancel-btn">
              <image class="poster-img flipOutY" :src="posterCloseUrl"></image>
            </div>
          </div>
        </view>
      </view>
    </u-popup>
    <canvas
      v-if="canvasShow"
      style="z-index: 688; position: absolute; left: -1000px"
      :style="{ width: posterWidthPx, height: posterHeightPx }"
      canvas-id="postCanvas"
      id="postCanvas"
    ></canvas>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { Toast, Alert } from '@/utils/dialog'
import { handlePath } from '@/utils/tools'
import { SHARE_NO_DATA_IMG } from '@/utils/_var'
import { getImageInfo } from '@/utils/uniapi'
import { draw } from '@/pages-crm/static/member-poster'
import { OP_UC_MP_APPID } from '@/utils/_var'
import env from '@/utils/env'
const posterBg = `${env.ossUrl}/MTDS/sale-tool-frontend/images/registerMember/yindaoruhui.png`
export default {
  props: {
    shareData: {
      type: Object,
      default: () => null
    }
  },
  data() {
    return {
      posterBg,
      posterShow: false,
      canvasShow: false,
      posterUrl: '',
      posterHeight: 0, // 画布高度，单位px
      posterWidth: 0, // 画布宽度，单位px
      qrcodeUrl: '',
      // 海报图临时Url
      shareBg: handlePath('/MTDS/sale-tool-frontend/images/registerMember/yindaoruhui.png'),
      posterContentUrl: handlePath('/MTDS/sale-tool-frontend/images/registerMember/fenxianghuashu.png'),
      posterCloseUrl: handlePath('/MTDS/sale-tool-frontend/images/registerMember/close.png'),
      posterCopySpeechUrl: handlePath('/MTDS/sale-tool-frontend/images/registerMember/copyspeech.png'),
      shareSpeech:
        '亲爱的客户：为了更好地为您提供定制化服务和优惠，欧派诚邀您成为品牌尊贵会员，享受海量会员专享优惠和特权！长按识别海报二维码，开启您的会员之旅！'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    extraData() {
      return {
        ...this.shareData,
        image: handlePath(this.posterBg || SHARE_NO_DATA_IMG),
        qrcodeUrl: this.qrcodeUrl
      }
    },
    posterWidthPx() {
      return this.posterWidth + 'px'
    },
    posterHeightPx() {
      return this.posterHeight + 'px'
    }
  },
  methods: {
    async init() {
      // 计算画布高度
      // 获取封面图高度
      const cover = await getImageInfo(handlePath(this.posterBg || SHARE_NO_DATA_IMG))
      console.log('cover', cover)
      this.getPosterSize(cover)
      this.canvasShow = true
    },
    getPosterSize(cover) {
      // 获取屏幕宽度
      const { screenWidth } = uni.getSystemInfoSync()
      // 把rpx转换为px
      const lengthCalc = (designLength) => designLength * (screenWidth / 750)
      // 弹窗宽度和海报宽度一致
      const width = lengthCalc(700)
      // 算出比例
      let scale = cover.width / cover.height
      if (scale > 1.5) {
        scale = 1.5
      } else if (scale < 2 / 3) {
        scale = 2 / 3
      }
      // 算出popup中的图片的高度
      const imageHeight = width / scale
      // 画布高度 = 图片高度 + otherHeight(otherHeight为图片外的内容的高度)
      this.posterHeight = imageHeight
      this.posterWidth = width
    },
    async openPoster(actionType = 'POSTER') {
      uni.showLoading({
        title: '生成海报中'
      })
      const qrcodeRes = await this.getQrCodeCreate()
      if (qrcodeRes.qrcodeUrl) {
        this.qrcodeUrl = `${env.ossUrl}/${qrcodeRes.qrcodeUrl}`
        await this.init()
        // 判断是生成文章详情海报 还是 装修测试海报
        // console.log('extraData', this.extraData)
        draw({ ...this.extraData }, this.userInfo, this)
          .then((url) => {
            uni.hideLoading()
            this.posterUrl = url
            this.posterShow = true
          })
          .catch((e) => {
            console.error(e)
            uni.hideLoading()
            Toast('生成海报失败，请稍后再试！')
          })
      }
    },
    // 获取小程序二维码
    getQrCodeCreate(query = {}) {
      const sharePage = 'pages/mine/registerMember'
      const _appId = OP_UC_MP_APPID

      const data = {
        encrypt: true,
        appid: _appId,
        page: sharePage,
        originalScene: `mtdsUserId=${this.userInfo.id}&mpType=userCenter`, //类型：String  必有字段  备注：原始参数
        envVersion: env.envVersion,
        width: 500,
        autoColor: false,
        isHyaline: true,
        lineColorR: 1,
        lineColorG: 1,
        lineColorB: 1
      }
      return this.$http('common/qrCodeCreate', data).then((res) => {
        return res.data || { qrcodeUrl: '' }
      })
    },
    cancelPoster() {
      if (!this.isSinglePage) {
        this.posterShow = false
      }
      if (this.isSinglePage) {
        uni.navigateBack()
      }
    },
    /**
     * 保存图片到手机相册
     * */
    saveDraw() {
      /* #ifdef MP-WEIXIN */
      uni.saveImageToPhotosAlbum({
        filePath: this.posterUrl,
        success: () => {
          Toast('保存成功！')
          this.cancelPoster()
        },
        fail: (err) => {
          // 如果是授权失败，则跳转授权设置页面
          if (err.errMsg === 'saveImageToPhotosAlbum:fail auth deny') {
            uni.showModal({
              title: '提示',
              content: '若点击不授权，将无法使用保存图片功能',
              cancelText: '不授权',
              cancelColor: '#999',
              confirmText: '去授权',
              confirmColor: '#f94218',
              success: (res) => {
                if (res.confirm) {
                  uni.openSetting({
                    success(res) {}
                  })
                } else if (res.cancel) {
                  console.log('用户点击取消')
                }
              }
            })
          }
        }
      })
      /* #endif */
      /* #ifndef MP-WEIXIN */
      Alert('请右键图片保存')
      /* #endif */
    },
    async saveDrawAndSpeech() {
      if (this.shareSpeech) {
        uni.setClipboardData({
          data: this.shareSpeech
        })
      }
      this.saveDraw()
    }
  }
}
</script>
<style lang="scss" scoped>
.share-popup-panel {
  position: relative;
  overflow: hidden;
}
.op-share-poster {
  overflow: hidden;
}

.poster-img {
  width: 100%;
  height: 100%;
  border-radius: 24rpx;
}

.speech-panel {
  background: linear-gradient(150deg, #f3e2cb, #ffd1a6);
  border-radius: 30rpx;
  font-size: 24rpx;
  color: #555;
  margin-left: 59rpx;
  margin-right: 59rpx;
  padding-bottom: 10rpx;
  .title {
    color: #744129;
    font-size: 29rpx;
    font-family: PingFang;
    font-weight: bold;
    margin-bottom: 14rpx;
  }
}
.btn-group {
  margin-top: 17rpx;
  display: flex;
  box-sizing: border-box;
  justify-content: center;
  color: #ffffff;
  font-family: PingFang;
  text-align: center;
  line-height: 80rpx;
}

.post-cancel-btn {
  height: 48rpx;
  width: 48rpx;
}
.save-and-copy-btn {
  width: 350rpx;
  border-radius: 40rpx;
  font-weight: 500;
  font-size: 30rpx;
  width: 95%;
  padding: 20rpx 36rpx;
  padding-bottom: 0rpx;
}
.img-qrcode {
  height: 150rpx;
  width: 150rpx;
  position: absolute;
  top: 511rpx;
  left: 123rpx;
}
</style>

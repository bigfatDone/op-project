<template>
  <view class="share-popup-panel">
    <u-popup :show="posterShow" ref="poster" mode="center" :safeAreaInsetBottom="false" bgColor="transparent">
      <view class="op-share-poster" :style="{ width: posterWidthPx }">
        <view :style="{ width: posterWidthPx, fontSize: 0 }">
          <image :src="posterUrl" :style="{ width: posterWidthPx, height: posterHeightPx }"></image>
        </view>
        <div class="btn-group">
          <div class="post-cancel-btn" @click="cancelPoster">取消</div>
          <div class="save-and-copy-btn" @click="saveDraw">保存到相册</div>
        </div>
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
import { findpageDraw } from '@/root-components/static/createPoster'
import env from '@/utils/env'
const posterBg = `${env.ossUrl}/MTDS/sale-tool-frontend/images/my/calling-card/posterBackBg.png`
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
      posterWidth: 0 // 画布宽度，单位px
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    extraData() {
      if (!this.shareData) {
        return {
          image: handlePath(this.posterBg || SHARE_NO_DATA_IMG),
          title: '发现页分享'
        }
      }
      return {
        ...this.shareData,
        fromApplication: '',
        image: handlePath(this.posterBg || SHARE_NO_DATA_IMG),
        title: this.shareData.title || '发现页分享'
      }
    },
    posterWidthPx() {
      return this.posterWidth + 'px'
    },
    posterHeightPx() {
      return this.posterHeight + 'px'
    },
    isOboli() {
      return this.extraData?.isOboli
    }
  },
  methods: {
    async init() {
      // 计算画布高度
      // 获取封面图高度
      const cover = await getImageInfo(handlePath(this.posterBg || SHARE_NO_DATA_IMG))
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
      const otherHeight = lengthCalc(550)
      // 画布高度 = 图片高度 + otherHeight(otherHeight为图片外的内容的高度)
      this.posterHeight = imageHeight + otherHeight
      this.posterWidth = width
      console.log('posterWidth', width)
    },
    async openPoster(actionType = 'POSTER') {
      uni.showLoading({
        title: '生成海报中'
      })
      await this.init()
      // 判断是生成文章详情海报 还是 装修测试海报
      console.log('extraData', this.extraData)
      findpageDraw({ ...this.extraData }, this.userInfo, this)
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
  overflow: auto;
  max-height: 100vh;

  .speech-panel {
    background-color: rgba(255, 255, 255, 0.75);
    border-radius: 12rpx;
    font-size: 24rpx;
    text-align: center;
    color: #555;
    .title {
      font-size: 26rpx;
      font-family: PingFang;
      font-weight: bold;
      margin-bottom: 14rpx;
    }
  }
  .btn-group {
    margin-top: 35rpx;
    display: flex;
    box-sizing: border-box;
    justify-content: center;
    color: #ffffff;
    font-family: PingFang;
    text-align: center;
    line-height: 80rpx;
  }
  .save-btn {
    height: 35px;
    background-color: $u-primary;
    font-size: 28rpx;
    border-radius: 45rpx;
  }
  .post-cancel-btn {
    width: 160rpx;
    border-radius: 40rpx;
    border: solid 1rpx #fff;
    background: none;
    margin-right: 24rpx;
  }
  .save-and-copy-btn {
    width: 350rpx;
    border-radius: 40rpx;
    background: #4378ff;
    font-weight: 500;
    font-size: 30rpx;
  }
}
</style>

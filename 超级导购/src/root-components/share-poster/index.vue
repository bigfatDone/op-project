<template>
  <view class="share-popup-panel">
    <u-popup :show="posterShow" ref="poster" mode="center" :safeAreaInsetBottom="false" bgColor="transparent">
      <view class="op-share-poster" :style="{ width: posterWidth }">
        <view :style="{ width: posterWidth, fontSize: 0 }">
          <image :src="posterUrl" :style="{ width: posterWidth, height: posterHeight + 'px' }"></image>
        </view>
        <div class="speech-panel op-p-lg op-m-t-lg" v-if="speechData">
          <div class="title">——&nbsp;&nbsp;&nbsp;分享话术&nbsp;&nbsp;&nbsp;——</div>
          <text class="text">{{ speechData.shareSpeech }}</text>
        </div>
        <div class="btn-group">
          <div class="post-cancel-btn" @click="cancelPoster">取消</div>
          <div v-if="speechData" class="save-and-copy-btn" @click="saveDrawAndSpeech">复制话术并保存海报</div>
          <div v-else class="save-and-copy-btn" @click="saveDraw">保存到相册</div>
        </div>
      </view>
    </u-popup>
    <canvas
      v-if="canvasShow"
      style="z-index: 688; position: absolute; left: -1000px"
      :style="{ width: posterWidth, height: posterHeight + 'px' }"
      canvas-id="postCanvas"
      id="postCanvas"
    ></canvas>
  </view>
</template>
<script>
import { Toast, Alert } from '@/utils/dialog'
import { handlePath, btnCollector, asyncdDelay } from '@/utils/tools'
import { SHARE_NO_DATA_IMG } from '@/utils/_var'
import { getImageInfo } from '@/utils/uniapi'
import { draw } from '@/root-components/static/createPoster'
export default {
  props: {
    shareData: {
      type: Object,
      default: () => null
    },
    // 用于区分弹窗类型
    // const module = this.shareData.businessType || this.biType || ''
    // 这句代码的逻辑会因为 业务内的 businessType 跟当前模块的类型冲突 所以添加一个优先级最高的入参 modeType
    modeType: {
      type: String,
      default: ''
    },
    biType: {
      type: String,
      default: ''
    },
    // 特殊返回
    limitBack: {
      type: String,
      default: ''
    },
    // 是否为单独页面（非组件）
    isSinglePage: {
      type: Boolean,
      default: false
    },
    // 是否为获取图片模式 是则不弹出popup 通过emit返回海报url
    getImageUrl: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      posterShow: false,
      canvasShow: false,
      posterUrl: '',
      posterHeight: 700, // 画布高度，单位px
      posterWidth: '535rpx',
      speechData: null
    }
  },
  computed: {
    extraData() {
      if (!this.shareData) {
        return {}
      }
      return {
        ...this.shareData,
        biType: this.biType,
        image: handlePath(this.shareData.image || SHARE_NO_DATA_IMG),
        title: this.shareData.title || '分享'
      }
    },
    isOboli() {
      return this.extraData?.isOboli
    }
  },
  // mounted() {
  //   console.log('this.shareData = ', JSON.stringify(this.shareData))
  //   console.log('this.biType = ', this.biType)
  //   console.log('this.limitBack = ', this.limitBack)
  // },
  methods: {
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-click`)
      }
    },
    async init() {
      // 计算画布高度
      // 获取封面图高度
      const cover = await getImageInfo(handlePath(this.shareData.image || SHARE_NO_DATA_IMG))
      this._canvasSizeCalc20230504(cover)
      this.canvasShow = true
    },
    _canvasSizeCalc20230504(cover) {
      // 获取屏幕宽度
      const { screenWidth } = uni.getSystemInfoSync()
      const lengthCalc = (designLength) => designLength * (screenWidth / 750)

      const width = lengthCalc(535 - (43 + 15) * 2)
      // 算出比例
      let scale = cover.width / cover.height

      if (this.biType === 'activity') {
        if (scale > 2) {
          scale = 2
        } else if (scale < 2 / 3) {
          scale = 2 / 3
        }
      } else if (scale > 1.5) {
        scale = 1.5
      } else if (scale < 2 / 3) {
        scale = 2 / 3
      }
      // 算出popup中的图片的高度
      const imageHeight = width / scale
      const otherHeight = lengthCalc(65 + 45 + 107 + 133)
      // 弹窗最大高度
      // const popupHeight = windowHeight - 40
      // 如果图片高度加其他内容高度大于最大弹窗高度，则重置图片高度为弹窗高度-按钮高度-其他内容高度
      // if (imageHeight + otherHeight + 50 > popupHeight) {
      //   imageHeight = popupHeight - otherHeight - 50
      // }
      // 画布高度 = 图片高度 + otherHeight(otherHeight为图片外的内容的高度)
      this.posterHeight = imageHeight + otherHeight
    },
    /* _canvasSizeCalc20230307(cover) {
      // 获取屏幕宽度
      const { screenWidth, windowHeight } = uni.getSystemInfoSync()
      // 原宽度 690rpx
      const width = screenWidth / (375 / 345)
      // 算出比例
      const scale = cover.width / cover.height
      // 算出popup中的图片的高度
      let imageHeight = width / scale
      const otherHeight = (width - 20) * 0.4 + 40
      // 弹窗最大高度
      const popupHeight = windowHeight - 40
      // 如果图片高度加其他内容高度大于最大弹窗高度，则重置图片高度为弹窗高度-按钮高度-其他内容高度
      if (imageHeight + otherHeight + 50 > popupHeight) {
        imageHeight = popupHeight - otherHeight - 50
      }
      // 画布高度 = 图片高度 + otherHeight(otherHeight为图片外的内容的高度)
      this.posterHeight = imageHeight + otherHeight
    }, */
    // 获取海报顶部内容及分享话术
    async getPostTitleAndSpeech() {
      if (this.biType === 'honor_wall_relation') {
        return
      }
      let module = this.modeType || this.shareData.businessType || this.biType || ''
      if (
        module === 'product' ||
        module === 'CMS_DJJ_ALBUM' ||
        module === 'CMS_59800' ||
        module === 'activity' ||
        module === 'CMS_OPPEIN_HM_PRODUCT' ||
        module === 'renovation_treasure_box' ||
        module === 'service_main_promotion_taocan'
      ) {
        module = 'good-things'
      }
      if (!module) {
        return {}
      }
      const { status, data } = await this.$http(
        'common/getSharePosterDetail',
        {
          module
        },
        {
          hasToast: false
        }
      )
      console.log(status, data)
      if (status) {
        this.speechData = data
        return data
      } else {
        return {}
      }
    },
    async openPoster(actionType = 'POSTER') {
      this.biCollectFn()
      uni.showLoading({
        title: '生成海报中'
      })
      await this.init()
      await this.getPostTitleAndSpeech()
      if (this.shareData?.shareSpeech) {
        if (!this.speechData) {
          this.speechData = {
            shareSpeech: '',
            topTitle: ''
          }
        }
        this.speechData.shareSpeech = this.shareData?.shareSpeech
        this.speechData.topTitle = this.shareData?.topTitle || this.shareData?.title || ''
      }
      const topTitle = this.speechData?.topTitle || ''
      // 判断是生成文章详情海报 还是 装修测试海报
      // console.log(this.extraData)
      draw({ ...this.extraData, topTitle, limitBack: this.limitBack }, this.userInfo, this)
        .then((url) => {
          uni.hideLoading()
          this.posterUrl = url
          if (this.getImageUrl) {
            this.$emit('posterConfirm', { status: true, posterUrl: this.posterUrl })
          } else {
            this.posterShow = true
          }
          this.behaviorCreate(actionType)
        })
        .catch((e) => {
          console.error(e)
          uni.hideLoading()
          Toast('生成海报失败，请稍后再试！')
          this.$emit('posterConfirm', { status: false, posterUrl: null })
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
      this.biCollectFn()
      /* #ifdef MP-WEIXIN */
      uni.saveImageToPhotosAlbum({
        filePath: this.posterUrl,
        success: () => {
          Toast('保存成功！')
          this.$emit('confirm')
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
      if (this.speechData) {
        this.$copyText(this.speechData.shareSpeech, '话术')
        await asyncdDelay(200)
      }
      this.saveDraw()
    },
    async behaviorCreate(actionType) {
      const businessId = this.shareData?.caseId || this.shareData?.articleId
      if (!businessId || !this.shareData.businessType || !actionType) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        categoryId: '',
        businessId: businessId,
        businessName: this.shareData.title,
        businessType: this.shareData.businessType,
        actionType: actionType
      }
      try {
        this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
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
    width: 120rpx;
    border-radius: 40rpx;
    border: solid 1rpx #fff;
    background: none;
    margin-right: 24rpx;
  }
  .save-and-copy-btn {
    width: 350rpx;
    border-radius: 40rpx;
    background: linear-gradient(180deg, #ed2b2a, #fb7400);
    font-weight: 500;
    font-size: 30rpx;
  }
}
</style>

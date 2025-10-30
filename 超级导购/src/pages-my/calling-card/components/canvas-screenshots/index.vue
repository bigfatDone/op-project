<template>
  <view class="share-popup-panel">
    <u-popup
      :show="shareShow"
      mode="bottom"
      :customStyle="{
        borderRadius: '52rpx 52rpx 2rpx 2rpx',
        overflow: 'hidden'
      }"
      :closeOnClickOverlay="true"
      @close="shareShow = false"
    >
      <div class="share op-flex-y op-flex-between">
        <div class="share-content op-flex op-flex-around">
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareUserCenter('appMessage')">
            <view class="share-icon-bg bg-wechat op-flex-xy-center">
              <sl-icon name="fenxiang3" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">小程序分享</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareUserCenter('timeline')">
            <view class="share-icon-bg bg-friends op-flex-xy-center">
              <sl-icon name="pengyouquan" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">分享到朋友圈</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="createPosters">
            <view class="share-icon-bg bg-share op-flex-xy-center">
              <sl-icon name="shengchenghaibao" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">生成海报</view>
          </div>
        </div>
        <div class="cancel-btn" @click="shareShow = false">取消</div>
      </div>
    </u-popup>

    <u-popup
      :show="posterShow"
      ref="poster"
      mode="center"
      :customStyle="{
        borderRadius: '16rpx',
        overflow: 'hidden'
      }"
      :safeAreaInsetBottom="false"
      bgColor="transparent"
      @close="handlePposterClose"
    >
      <view class="op-share-poster" :style="{ width: posterWidth }">
        <div class="turn-btn-group">
          <div class="btn-item" :class="{ 'btn-active': !turnPoster }" @click="clickTurnBtn">正面</div>
          <div class="btn-item" :class="{ 'btn-active': turnPoster }" @click="clickTurnBtn">反面</div>
        </div>
        <div :style="{ width: posterWidth, height: posterHeight }">
          <image v-show="!turnPoster" class="poster-img flipInY" :src="posterUrl"></image>
          <image v-show="turnPoster && posterBackUrl" class="poster-img flipOutY" :src="posterBackUrl"></image>
        </div>
        <div class="btn-group">
          <div class="post-cancel-btn" @click="handlePposterClose">取消</div>
          <div class="save-btn" @click="saveDraw">保存到相册</div>
        </div>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { Toast, Alert } from '@/utils/dialog'
import { getTemplate, getQrCodeCreate } from '@/pages-my/static/palette'
import { objectToQuery, handleShareCommonData, deepClone } from '@/utils/tools'
import { OP_UC_MP_APPID, OP_OBOLI_MP_APPID } from '@/utils/_var'

import env from '@/utils/env'
export default {
  props: {
    // 模板信息
    callingCardInfo: {
      type: Object,
      default: null
    },
    shareData: {
      type: Object,
      default: () => null
    }
  },
  data() {
    return {
      // 展示分享弹窗
      shareShow: false,
      // 是否展示海报弹窗
      posterShow: false,
      // 海报图临时Url
      posterUrl: null,
      posterBackUrl: null,
      isCreateBack: false,
      posterWidth: '650rpx',
      posterHeight: '988rpx',
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      },
      turnPoster: false, // 翻转海报
      awaitForSave: false // 生成背面图片后触发保存
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    extraData() {
      return {
        ...this.shareData,
        mtdsUserId: this?.userInfo?.id,
        fromApplication: 'sale-tool'
      }
    }
  },
  methods: {
    ...mapActions(['addInteractTrail']),
    show() {
      this.shareShow = true
    },
    // 生成海报分享
    createPosters() {
      this.shareShow = false
      this.initPalette(this.callingCardInfo, this.shareData)
    },
    // 展示海报弹窗
    handlePposterShow(imgUrl) {
      this.posterShow = true
      if (this.isCreateBack) {
        this.posterBackUrl = imgUrl
        this.awaitForSave && this.saveDraw()
      } else {
        this.posterUrl = imgUrl
      }
      this.isCreateBack = false
    },
    // 关闭海报弹窗
    handlePposterClose() {
      this.posterShow = false
      this.painterConfig.palette = null
      this.turnPoster = false
      this.posterBackUrl = ''
      this.$emit('painterConfigChange', this.painterConfig)
    },
    /**
     * 保存图片到手机相册
     * */
    saveFun(path) {
      return new Promise((resolve, reject) => {
        uni.saveImageToPhotosAlbum({
          filePath: path,
          success: (res) => {
            resolve(res)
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
            reject(err)
          }
        })
      })
    },
    async saveDraw() {
      if (!this.posterBackUrl) {
        await this.createPosterBack()
        this.awaitForSave = true
        return
      }

      /* #ifdef MP-WEIXIN */
      this.$showLoading('正在保存...')
      const resFront = await this.saveFun(this.posterUrl)
      const resBack = await this.saveFun(this.posterBackUrl)
      this.awaitForSave = false
      this.$hideLoading()
      if (resFront && resBack) {
        Toast('保存成功！')
        this.handlePposterClose()
        this.$emit('confirm')
      }
      /* #endif */
      /* #ifndef MP-WEIXIN */
      Alert('请右键图片保存')
      /* #endif */
    },
    // 去个人中心分享
    shareUserCenter(type) {
      const isHaveOppein = this.userInfo?.brandCategoryList.filter((x) => x.brand === 'brand_oppein')
      const isHaveOuboli = this.userInfo?.brandCategoryList.filter((x) => x.brand === 'brand_oboli')
      const isOboli = (isHaveOuboli.length && !isHaveOppein.length) || false
      const extraData = handleShareCommonData(this.extraData, false, { isOboli })
      extraData.openType = type

      const sharePath = isOboli
        ? 'plugin://saleToolPlugin/calling-card-preview?' + objectToQuery(extraData)
        : '/pages/saleTool/pages-calling-card/calling-card-preview/index'
      const appId = isOboli ? OP_OBOLI_MP_APPID : OP_UC_MP_APPID

      if (isOboli) {
        // 跳转到欧铂丽ihome小程序
        extraData.toApplication = 'ihome-mp'
      }

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 isOboli： ${isOboli}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId,
        path: sharePath,
        extraData,
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: (err) => {},
        complete: () => {}
      })
    },

    // 海报生成
    async initPalette(callingCardInfo, shareData) {
      this.$showLoading('正在生成海报...')
      this.painterConfig.palette = null
      this.$emit('painterConfigChange', this.painterConfig)
      // 小程序码
      let qrcodeRes = {}
      if (this.isCreateBack) {
        qrcodeRes = await getQrCodeCreate(shareData)
      }
      console.log('this.isCreateBack', this.isCreateBack)
      this.painterConfig.dancePalette = getTemplate(callingCardInfo, qrcodeRes)
      this.painterConfig.palette = this.painterConfig.dancePalette
      this.$emit('painterConfigChange', this.painterConfig)
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.handlePposterShow(data.path)
      setTimeout(() => {
        this.painterConfig.palette = null
        this.$emit('painterConfigChange', this.painterConfig)
      }, 100)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$Toast('海报生成失败')
    },
    // 绘制结束
    handleDidShow() {
      this.$hideLoading()
    },
    clickTurnBtn() {
      this.turnPoster = !this.turnPoster
      if (this.turnPoster && !this.posterBackUrl) {
        this.createPosterBack()
      }
    },
    async createPosterBack() {
      this.isCreateBack = true
      const callingCardInfo = deepClone(this.callingCardInfo)
      callingCardInfo.tmplType = 'template7'
      await this.initPalette(callingCardInfo, this.shareData)
    }
  }
}
</script>
<style lang="scss" scoped>
.share-popup-panel {
  position: relative;
  overflow: hidden;
}
.share {
  border-radius: 52rpx 52rpx 2rpx 2rpx;

  &-content {
    padding: 60rpx 0;
    background-color: rgba(0, 0, 0, 0.05);
  }

  &-icon-bg {
    width: 120rpx;
    height: 120rpx;
    border-radius: 100%;
    &.bg-wechat {
      background-color: #06c285;
    }
    &.bg-friends {
      background-color: #2b79d7;
    }
    &.bg-share {
      background-color: #f65032;
    }
  }

  &-text {
    margin-top: 10rpx;
    color: #666666;
    font-size: 22rpx;
    line-height: 30rpx;
    height: 30rpx;
  }
  .cancel-btn {
    font-size: 34rpx;
    font-weight: 400;
    height: 120rpx;
    text-align: center;
    line-height: 120rpx;
    color: #333;
    background-color: #fff;
  }
}

.op-share-poster {
  overflow: hidden;
}
.turn-btn-group {
  margin: 0 auto 30rpx;
  display: flex;
  width: 308rpx;
  height: 60rpx;
  border-radius: 30rpx;
  font-size: 28rpx;
  color: #fff;
  overflow: hidden;
  text-align: center;
  .btn-item {
    width: 50%;
    height: 100%;
    line-height: 60rpx;
    background: rgba(255, 255, 255, 0.4);
  }
  .btn-active {
    background-color: $u-primary;
  }
}
.btn-group {
  display: flex;
  flex-direction: row;
  box-sizing: border-box;
  justify-content: space-between;
}
.save-btn {
  height: 86rpx;
  width: calc(50% - 12rpx);
  background-color: $u-primary;
  margin-top: 30rpx;
  line-height: 86rpx;
  text-align: center;
  font-size: 30rpx;
  border-radius: 45rpx;
  color: #ffffff;
}
.post-cancel-btn {
  height: 86rpx;
  width: calc(50% - 12rpx);
  margin-top: 30rpx;
  line-height: 86rpx;
  text-align: center;
  font-size: 30rpx;
  border-radius: 45rpx;
  color: $u-primary;
  background: #fff;
}

.poster-img {
  width: 100%;
  height: 100%;
  border-radius: 24rpx;
}
@keyframes flipInY {
  0% {
    -webkit-transform: perspective(400px) rotateY(90deg);
    -ms-transform: perspective(400px) rotateY(90deg);
    transform: perspective(400px) rotateY(90deg);
  }
  100% {
    -webkit-transform: perspective(400px) rotateY(0deg);
    -ms-transform: perspective(400px) rotateY(0deg);
    transform: perspective(400px) rotateY(0deg);
  }
}
@keyframes flipOutY {
  0% {
    -webkit-transform: perspective(400px) rotateY(-90deg);
    -ms-transform: perspective(400px) rotateY(-90deg);
    transform: perspective(400px) rotateY(-90deg);
  }
  100% {
    -webkit-transform: perspective(400px) rotateY(0deg);
    -ms-transform: perspective(400px) rotateY(0deg);
    transform: perspective(400px) rotateY(0deg);
  }
}
.flipInY {
  animation-name: flipInY;
  animation-duration: 300ms;
}
.flipOutY {
  animation-name: flipOutY;
  animation-duration: 300ms;
}
</style>

<template>
  <view class="poster-popup" v-if="showPosterPopup">
    <view class="poster-container">
      <canvas
        class="poster-canvas"
        :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
        canvas-id="postCanvas"
        id="postCanvas"
      ></canvas>
      <template v-if="posterUrl">
        <view class="poster-setting op-bg-fff">
          <div class="cell op-m-b-lg op-flex-y-center op-flex-between">
            <div class="label">展示个人信息</div>
            <switch class="switch" color="#4378FF" :checked="setting.showPersonalInfo" @change="showPersonalInfoChange"></switch>
          </div>
          <div class="cell op-m-b-lg op-flex-y-center op-flex-between">
            <div class="label">展示定位信息</div>
            <switch class="switch" color="#4378FF" :checked="setting.showLocation" @change="showLocationChange"></switch>
          </div>
          <div class="op-flex-y-center">
            <div class="location-label op-flex-1 op-m-r-lg">{{ setting.location || callingCardInfo.address || '加载中...' }}</div>
            <div class="get-location-btn" @click="chooseLocationHandle">定位</div>
          </div>
        </view>
        <view class="poster-btn" v-if="posterUrl">
          <view class="poster-btn-cancel" @click="close">关闭</view>
          <view class="poster-btn-confirm" @click="savePoster">保存海报</view>
        </view>
      </template>
    </view>
  </view>
</template>
<script>
import env from '@/utils/env'
// import { mapGetters, mapActions } from 'vuex'
import { getImageInfo } from '@/utils/uniapi'
import { qrCodeCreate } from '@/root-components/static/createPoster.js'
import { Toast } from '@/utils/dialog'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import { handlePath } from '@/utils/tools'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/beautify`

// 绘制圆角矩形
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + width - radius, y)
  ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI)
  ctx.lineTo(x + width, y + height - radius)
  ctx.arc(x + width - radius, y + height - radius, radius, 0, 0.5 * Math.PI)
  ctx.lineTo(x + radius, y + height)
  ctx.arc(x + radius, y + height - radius, radius, 0.5 * Math.PI, 1 * Math.PI)
  ctx.lineTo(x, y + radius)
  ctx.arc(x + radius, y + radius, radius, 1 * Math.PI, 1.5 * Math.PI)
  ctx.closePath()
}
export default {
  props: {
    shareData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      canvasWidth: 300,
      canvasHeight: 460,
      posterUrl: '',
      setting: {
        showPersonalInfo: true,
        showLocation: true,
        location: ''
      },
      showPosterPopup: false,
      qrcodeUrl: '',
      callingCardInfo: {
        avatar: '',
        name: '',
        mobile: '',
        address: ''
      },
      imageInfoMap: {},
      aiVs: `${imageOssPath}/ai-vs-new.png`,
      prototypeImage: '',
      styleEffectImg: ''
    }
  },
  computed: {
    // ...mapGetters(['location', 'chooseLocation'])
  },
  methods: {
    // ...mapActions(['initLocation']),
    async getImage(path, desc) {
      if (this.imageInfoMap[desc]) {
        return this.imageInfoMap[desc]
      } else {
        const info = await getImageInfo(path, desc)
        this.imageInfoMap[desc] = info
        return info
      }
    },
    async showPersonalInfoChange(e) {
      this.setting.showPersonalInfo = e.detail.value
      uni.showLoading({ title: '海报重新生成中' })
      this.posterUrl = await this.drawShareImage()
      uni.hideLoading()
    },
    async showLocationChange(e) {
      if (e) {
        this.setting.showLocation = e.detail.value
      }
      uni.showLoading({ title: '海报重新生成中' })
      this.posterUrl = await this.drawShareImage()
      uni.hideLoading()
    },
    // 获取名片中的用户头像、名字、手机号
    async getBizcard() {
      try {
        const { status, data, message } = await this.$http('callingCard/getBizcard')
        if (!status) {
          uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
          this.setting.showPersonalInfo = false
          this.callingCardInfo = null
          return
        }
        if (data) {
          this.callingCardInfo = data
        } else {
          this.setting.showPersonalInfo = false
          this.callingCardInfo = null
        }
      } catch (error) {
        console.error('名片获取', error)
      }
    },
    async chooseLocationHandle() {
      wx.chooseLocation({
        // latitude: this.location.latitude,
        // longitude: this.location.longitude,
        success: (e) => {
          // console.log('wx.chooseLocation', e)
          if (e.errMsg !== 'chooseLocation:ok') {
            return
          }
          this.setting.location = e.name
          this.setting.showLocation = true
          this.showLocationChange()
        }
      })
    },
    async getQrcode() {
      const { qrcodeUrl } = await qrCodeCreate({ ...this.shareData, fromApplication: '' })
      if (!qrcodeUrl) {
        Toast('二维码生成失败')
        return
      }
      this.qrcodeUrl = qrcodeUrl
    },
    async openPoster() {
      // 生成海报分享图
      this.showPosterPopup = true
      uni.showLoading({ title: '海报生成中' })
      // await this.initLocation()
      // this.setting.location = this.chooseLocation.address
      await this.getQrcode()
      await this.getBizcard()
      this.posterUrl = await this.drawShareImage()
      uni.hideLoading()
    },
    savePoster() {
      uni.saveImageToPhotosAlbum({
        filePath: this.posterUrl,
        success: () => {
          Toast('保存成功！')
          this.showPosterPopup = false
          this.posterUrl = ''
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
    },
    async drawShareImage() {
      return new Promise(async (resolve, reject) => {
        console.log('prototypeImage', this.prototypeImage)
        console.log('styleEffectImg', this.styleEffectImg)
        const ctx = uni.createCanvasContext('postCanvas', this)
        ctx.strokeStyle = 'transparent' // 画笔颜色：透明

        // #region 定义及计算画布和相关元素的尺寸

        // 获取屏幕宽高
        const { windowWidth, windowHeight } = uni.getSystemInfoSync()
        console.log('windowWidth', windowWidth, 'windowHeight', windowHeight)
        const scale = windowWidth / 750 // 屏幕与设计稿的实际转换比例

        // 计算外框 w：616rpx h：989rpx
        const canvasWidth = scale * 616
        this.canvasWidth = canvasWidth
        // 因为个人信息和定位信息不一定显示，所以要动态计算高度
        // const canvasHeight = scale * 989
        // this.canvasHeight = canvasHeight

        // 个人信息
        let personalInfoHeight = 0
        const avatarHeight = 74 * scale
        const avatarBorder = 0
        if (this.setting.showPersonalInfo) {
          // 头像 h：74rpx w：74rpx l: 36rpx t: 42rpx mb: 24rpx
          personalInfoHeight = avatarHeight + scale * 24
        }

        // 内框 w：548rpx h：670rpx
        const posterWidth = scale * 548
        const posterHeight = scale * 670

        // 下方二维码及定位及文字块
        const qrcodeHeight = scale * 160
        const qrcodeMarginTop = 0 - scale * 40

        // 画布X轴内边距
        const canvasPaddingLeft = scale * 34
        const canvasPaddingRight = scale * 34
        // 画布Y轴内边距 上：42rpx 下：44rpx
        const canvasPaddingTop = scale * 42
        const canvasPaddingBottom = scale * 44

        const canvasHeight = canvasPaddingTop + personalInfoHeight + posterHeight + qrcodeHeight + qrcodeMarginTop + canvasPaddingBottom
        this.canvasHeight = canvasHeight
        // #endregion

        // #region 绘制底色
        // ctx.fillStyle = '#F5F5F5'
        // background-image: linear-gradient(179deg, #F6FAFF 0%, #E1E8FF 100%);
        // 创建渐变色 // 参考[https://cloud.tencent.com/developer/article/1585939]
        const my_gradient = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight)
        my_gradient.addColorStop(0, '#F6FAFF')
        my_gradient.addColorStop(1, '#E1E8FF')
        ctx.fillStyle = my_gradient // 设置渐变色
        drawRoundedRect(ctx, 0, 0, canvasWidth, canvasHeight, 36 * scale)
        ctx.fill() // 立即填充
        // ctx.stroke() // 立即画出（描边）
        // #endregion

        // #region 绘制个人信息
        if (this.setting.showPersonalInfo) {
          // 头像 h：74rpx w：74rpx l: 36rpx t: 42rpx mb: 24rpx
          // 画一个圆，用作头像的背景色
          const avatarCenter = [canvasPaddingLeft + avatarHeight / 2, canvasPaddingTop + avatarHeight / 2]
          ctx.save()
          ctx.beginPath()
          ctx.arc(avatarCenter[0], avatarCenter[1], avatarHeight / 2, 0, 2 * Math.PI)
          ctx.fillStyle = '#A5A5A5'
          ctx.fill() // 立即填充
          // ctx.stroke() // 立即画出（描边）
          ctx.clip()
          const avatarUrl = handlePath(this.callingCardInfo.avatar || DEFAULT_NO_DATA_IMAGE)
          const avatarImg = await this.getImage(avatarUrl, '头像')
          ctx.drawImage(
            avatarImg.path,
            avatarCenter[0] - avatarHeight / 2 + avatarBorder,
            avatarCenter[1] - avatarHeight / 2 + avatarBorder,
            avatarHeight - avatarBorder * 2,
            avatarHeight - avatarBorder * 2
          )
          ctx.restore()

          // 姓名 h：40rpx l: 129rpx t: 39rpx
          // font-family: PingFangSC-Semibold;
          ctx.textBaseline = 'middle'
          ctx.textAlign = 'left'
          ctx.font = `bold ${Math.round(28 * scale)}px PingFangSC-Semibold`
          ctx.fillStyle = '#333333'
          ctx.fillText(this.callingCardInfo.name, 129 * scale, canvasPaddingTop + (40 / 2) * scale)
          // 电话 h：33rpx l: 129rpx t: 79rpx
          // font-family: PingFangSC-Regular;
          ctx.font = `normal ${Math.round(24 * scale)}px PingFangSC-Regular`
          ctx.fillStyle = '#666666'
          ctx.fillText(this.callingCardInfo.mobile, 129 * scale, canvasPaddingTop + (40 + 36 / 2) * scale)
        }
        // #endregion

        // #region 绘制海报核心图片逻辑
        const postRadius = 24 * scale // 海报圆角
        // 定义上下图片分割线位置
        const splitLine = [
          { x: canvasPaddingLeft, y: canvasPaddingTop + personalInfoHeight + 297 }, // 左
          { x: canvasWidth - canvasPaddingLeft, y: canvasPaddingTop + personalInfoHeight + 40 } // 右
        ]

        // 根据给定的中心点和宽高，绘制图片
        function drawImageAspectFill(ctx, img, center, width, height) {
          // console.log('drawImageAspectFill', img, center, width, height)
          const imgRate = img.width / img.height
          const showRate = width / height
          let imgWidth, imgHeight // 图片渲染时的宽高
          if (imgRate > showRate) {
            // 图片横纵比例大于显示横纵比例
            imgHeight = height
            imgWidth = imgHeight * imgRate
          } else {
            // 图片横纵比例小于显示横纵比例
            imgWidth = width
            imgHeight = imgWidth / imgRate
          }
          // 图片渲染时左上角的坐标
          const imgX = center.x - imgWidth / 2
          const imgY = center.y - imgHeight / 2
          ctx.drawImage(img.path, imgX, imgY, imgWidth, imgHeight)
        }
        // #region 绘制上方(原图)
        const imageOne = await this.getImage(env.ossUrl + '/' + this.prototypeImage, '原图')
        // imageOnePoints => i1ps // 太长了，简写一下 // 顺时针
        const i1ps = [
          { x: canvasPaddingLeft, y: canvasPaddingTop + personalInfoHeight }, // 左上
          { x: canvasWidth - canvasPaddingRight, y: canvasPaddingTop + personalInfoHeight }, // 右上
          splitLine[1], // 右下
          splitLine[0] // 左下
        ]

        // 圆角矩形上方切片
        ctx.save() // 可以在使用 clip 方法前通过使用 save 方法对当前画布区域进行保存，
        ctx.beginPath()
        // 绘制上方两角是圆角的不规则图形的上半部分
        function drawTopRoundedRect(ctx, x, y, width, radius) {
          ctx.moveTo(x, y + radius)
          ctx.arc(x + radius, y + radius, radius, 1 * Math.PI, 1.5 * Math.PI)
          ctx.lineTo(x + width - radius, y)
          ctx.arc(x + width - radius, y + radius, radius, 1.5 * Math.PI, 2 * Math.PI)
        }
        drawTopRoundedRect(ctx, i1ps[0].x, i1ps[0].y, posterWidth, postRadius)
        ctx.lineTo(i1ps[2].x, i1ps[2].y) // 连接后续点
        ctx.lineTo(i1ps[3].x, i1ps[3].y) // 连接后续点
        ctx.closePath() // 闭合路径（连接首尾点）
        ctx.clip() // 从原始画布中剪切任意形状和尺寸。一旦剪切了某个区域，则所有之后的绘图都会被限制在被剪切的区域内（不能访问画布上的其他区域）。
        const lowwerY = Math.max(splitLine[0].y, splitLine[1].y) // 计算分割线中较低的位置
        const center1 = { x: canvasWidth / 2, y: (i1ps[0].y + lowwerY) / 2 }
        drawImageAspectFill(ctx, imageOne, center1, posterWidth, lowwerY - i1ps[0].y)
        ctx.restore() // 并在以后的任意时间通过restore方法对其进行恢复。
        // #endregion

        // #region 绘制下方(效果图)
        const imageTwo = await this.getImage(env.ossUrl + '/' + this.styleEffectImg, '效果图')
        // imageTwoPoints => i2ps // 太长了，简写一下 // 逆时针
        const i2ps = [
          { x: canvasPaddingLeft, y: canvasPaddingTop + personalInfoHeight + posterHeight }, // 左下
          { x: canvasWidth - canvasPaddingRight, y: canvasPaddingTop + personalInfoHeight + posterHeight }, // 右下
          splitLine[1], // 右上
          splitLine[0] // 左上
        ]
        ctx.save() // 可以在使用 clip 方法前通过使用 save 方法对当前画布区域进行保存，
        ctx.beginPath()
        // 绘制下方两角是圆角的不规则图形的下半部分
        function drawBottomRoundedRect(ctx, x, y, width, radius) {
          ctx.moveTo(x, y - radius)
          ctx.arc(x + radius, y - radius, radius, 0, 0.5 * Math.PI, true)
          ctx.lineTo(x + width - radius, y)
          ctx.arc(x + width - radius, y - radius, radius, 0.5 * Math.PI, 0, true)
        }
        drawBottomRoundedRect(ctx, i2ps[0].x, i2ps[0].y, posterWidth, postRadius)
        ctx.lineTo(i2ps[2].x, i2ps[2].y) // 连接后续点
        ctx.lineTo(i2ps[3].x, i2ps[3].y) // 连接后续点
        ctx.closePath() // 闭合路径（连接首尾点）
        ctx.clip() // 从原始画布中剪切任意形状和尺寸。一旦剪切了某个区域，则所有之后的绘图都会被限制在被剪切的区域内（不能访问画布上的其他区域）。
        const upperY = Math.min(splitLine[0].y, splitLine[1].y) // 计算分割线中较高的位置
        const center2 = { x: canvasWidth / 2, y: (i2ps[0].y + upperY) / 2 }
        drawImageAspectFill(ctx, imageTwo, center2, posterWidth, i2ps[0].y - upperY)
        ctx.restore() // 并在以后的任意时间通过restore方法对其进行恢复。
        // #endregion

        // #region 画vs图片
        const imageVs = await this.getImage(this.aiVs, 'vs效果')
        const imageVsRate = imageVs.width / imageVs.height
        const imageVsWidth = posterWidth - 40
        const imageVsHeight = imageVsWidth / imageVsRate + 20
        // 从分割线计算中心点再逆推出左上角
        const vsCenter = { x: (splitLine[0].x + splitLine[1].x) / 2, y: (splitLine[0].y + splitLine[1].y) / 2 }
        const vsLeftTop = { x: vsCenter.x - imageVsWidth / 2, y: vsCenter.y - imageVsHeight / 2 }
        ctx.drawImage(imageVs.path, vsLeftTop.x, vsLeftTop.y, imageVsWidth, imageVsHeight)
        // #endregion
        // #endregion 绘制海报核心图片逻辑

        // #region 画小程序码
        // 画一个圆，用作小程序码背景色
        const qrcodeLeftTop = { x: canvasPaddingLeft, y: canvasPaddingTop + personalInfoHeight + posterHeight + qrcodeMarginTop }
        const qrcodeCenter = { x: qrcodeLeftTop.x + qrcodeHeight / 2, y: qrcodeLeftTop.y + qrcodeHeight / 2 }
        ctx.beginPath()
        ctx.arc(qrcodeCenter.x, qrcodeCenter.y, qrcodeHeight / 2, 0, 2 * Math.PI)
        ctx.fillStyle = '#ffffff'
        ctx.fill() // 立即填充
        // ctx.stroke() // 立即画出（描边）

        // 画小程序码
        if (this.qrcodeUrl) {
          const qrcode = await this.getImage(env.ossUrl + '/' + this.qrcodeUrl, '小程序二维码')
          const qrcodeBorder = 2
          ctx.drawImage(
            qrcode.path,
            qrcodeLeftTop.x + qrcodeBorder,
            qrcodeLeftTop.y + qrcodeBorder,
            qrcodeHeight - qrcodeBorder * 2,
            qrcodeHeight - qrcodeBorder * 2
          )
        }
        // #endregion

        // #region 下方二维码及定位及文字块
        const moreLeftTop = { x: 230 * scale, y: qrcodeCenter.y }

        // 小程序码右则固定文本
        const textImg = await this.getImage(`${imageOssPath}/more-text.png`, '更多信息')
        const textImgWidth = 257 * scale
        const textImgHeight = (textImgWidth / textImg.width) * textImg.height
        // ctx.drawImage(textImg.path, moreLeftTop.x, moreLeftTop.y, textImgWidth, textImgHeight)

        const address = this.setting.location || this.callingCardInfo?.address
        if (this.setting.showLocation && address) {
          ctx.drawImage(textImg.path, moreLeftTop.x, moreLeftTop.y + 16 * scale, textImgWidth, textImgHeight)
          // 地址图标
          const locationImg = await this.getImage(`${imageOssPath}/location.png`, '地址图标')
          const locationImgHeight = 24 * scale
          const locationImgWidth = (locationImgHeight / locationImg.height) * locationImg.width
          ctx.drawImage(locationImg.path, moreLeftTop.x, moreLeftTop.y - locationImgHeight, locationImgWidth, locationImgHeight)

          // 地址文本
          ctx.font = `normal ${Math.round(24 * scale)}px PingFangSC-Regular`
          ctx.fillStyle = '#333333'
          const addressLeft = moreLeftTop.x + 30 * scale
          ctx.fillText(address, addressLeft, moreLeftTop.y - 10 * scale, canvasWidth - addressLeft - canvasPaddingRight)
        } else {
          ctx.drawImage(textImg.path, moreLeftTop.x, moreLeftTop.y, textImgWidth, textImgHeight)
        }
        // #endregion
        ctx.draw()

        // 绘制图片并转换为图片路径
        uni.canvasToTempFilePath(
          {
            canvasId: 'postCanvas',
            success: (res) => {
              // this.posterUrl = res.tempFilePath
              resolve(res.tempFilePath)
            },
            fail: function (err) {
              // console.log('canvasToTempFilePath', err)
              reject(err)
            }
          },
          this
        )
      })
    },
    show(prototypeImage, styleEffectImg) {
      this.imageInfoMap['原图'] = null
      this.imageInfoMap['效果图'] = null
      this.prototypeImage = decodeURIComponent(prototypeImage)
      this.styleEffectImg = decodeURIComponent(styleEffectImg)
      this.openPoster()
    },
    close() {
      this.posterUrl = ''
      this.showPosterPopup = false
    }
  }
}
</script>
<style lang="scss" scoped>
.poster-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vh;
  height: 100vh;
  background: rgba(0, 0, 0, 0.8);
  z-index: 10;
}
.poster-container {
  width: 750rpx;
}
.poster-canvas {
  margin: calc(var(--status-bar-height) + 44px + 50rpx) auto 0;
  // border-radius: 10rpx;
  overflow: hidden;
}
.poster-setting {
  width: 616rpx;
  margin: 24rpx auto 30rpx;
  box-sizing: border-box;
  padding: 36rpx;
  border-radius: 24rpx;
  .cell {
    height: 44rpx;
  }
  .label {
    line-height: 44rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
  }
  .switch {
    transform: scale(0.6);
    margin-right: -24rpx;
  }
  .location-label {
    line-height: 60rpx;
    background: #f1f1f1;
    border-radius: 12rpx;
    padding: 0 16rpx;
    word-wrap: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    color: #999999;
    font-size: 24rpx;
  }
  .get-location-btn {
    width: 96rpx;
    line-height: 60rpx;
    background: #4378ff;
    border-radius: 12rpx;
    text-align: center;

    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #ffffff;
  }
}
.poster-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 24rpx;
  .poster-btn-cancel {
    background: rgba(0, 0, 0, 0.3);
    border: 1rpx solid rgba(255, 255, 255, 0.8);
    color: #ffffff;
    font-size: 32rpx;
    font-weight: 600;
    padding: 24rpx 72rpx;
    border-radius: 50rpx;
    margin-right: 36rpx;
  }
  .poster-btn-confirm {
    background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
    padding: 24rpx 72rpx;
    border-radius: 50rpx;
  }
}
</style>

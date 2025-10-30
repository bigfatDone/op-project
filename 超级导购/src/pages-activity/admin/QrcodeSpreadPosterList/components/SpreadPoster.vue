<template>
  <scroll-view :scroll-y="true" class="main" @click="close" id="spreadPoster">
    <canvas
      style="z-index: 688; position: absolute; left: -2000px"
      :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      canvas-id="postCanvas"
    ></canvas>
    <img :src="posterUrl" v-if="showPosterImage" class="posterImage" mode="widthFix" :show-menu-by-longpress="true" />
    <div class="share-text" v-if="copyText && !loading">
      <div class="title">
        <div class="line"></div>
        <span>分享话术</span>
        <div class="line"></div>
      </div>
      <div class="message">{{ copyText }}</div>
    </div>
    <div class="save-btn" v-if="!loading">
      <CustomButton
        :textColor="getBtnTextColor()"
        width="350rpx"
        height="80rpx"
        font-size="30rpx"
        :background="getBgBtnColor()"
        @onClick="saveAndCopy"
        radius="40rpx"
      >
        {{ copyText ? '复制话术并保存海报' : '保存海报' }}
      </CustomButton>
    </div>
    <view class="poster-swiper" v-if="posterSwiperList.length > 1">
      <swiper class="swiper">
        <swiper-item v-for="(item, index) in posterSwiperList" :key="index">
          <div class="poster-group">
            <div v-for="(img, i) in item" :key="i">
              <img :src="img.url" mode="aspectFit" @click.stop="createPoster(img.no)" />
              <div class="img-mark" v-if="img.no === no"></div>
            </div>
          </div>
        </swiper-item>
      </swiper>
    </view>
  </scroll-view>
</template>

<script>
import { mapGetters } from 'vuex'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import { bgColorMap, bgImageMap } from '@/pages-activity/static/posterThemeData.js'
import { handlePath } from '@/utils/tools'
import { splitArr } from '@/pages-activity/static/index'
import { getImageInfo } from '@/utils/uniapi'
import { drawRoundedRect, drawCircle, saveDraw } from '@/pages-activity/static/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
export default {
  name: 'SpreadPoster',
  components: {
    CustomButton
  },
  props: {
    posterList: {
      type: Array,
      default: () => []
    },
    isLive: {
      type: Boolean,
      default: false
    },
    qrCodeImg: {
      type: String,
      default: ''
    },
    copyText: {
      type: String,
      default: ''
    },
    posterStyle: {
      type: Number,
      default: 0
    },
    backgroundColor: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      bizcardInfo: {},
      nickName: '',
      avatarUrl: '',
      isBusinessUser: true,
      canvasWidth: '',
      canvasHeight: '',
      posterUrl: '',
      qrcodeUrl: '',
      qrcodeImageInfo: null,
      showPosterImage: false,
      no: null,
      loading: false,
      logo: handlePath('oppeinAI/32lovehome/promotionTools/brand/spreadPoster/poster-logo.png'),
      footerBg: '',
      liveIcon: handlePath('oppeinAI/32lovehome/promotionTools/brand/spreadPoster/live-icon.png')
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo', 'liveShowConfig']),
    posterSwiperList() {
      return splitArr(this.posterList, 4)
    },
    colorIndex() {
      return bgColorMap[this.backgroundColor] ? this.backgroundColor : 0
    }
  },
  created() {
    this.footerBg = handlePath('oppeinAI/32lovehome/promotionTools/brand/spreadPoster/' + bgImageMap[this.colorIndex])
  },
  methods: {
    async createPoster(no) {
      if (this.loading) {
        return
      }
      uni.showLoading({
        title: '生成海报中'
      })
      this.loading = true
      this.nickName = (this.activityUser.mtdsUser ? this.activityUser.mtdsName : this.activityUser.name) || this.userInfo.name
      this.avatarUrl = this.activityUser.avatar || this.userInfo.picture || DEFAULT_HEAD
      this.no = no
      let coverPath = ''
      this.posterSwiperList.forEach((item) => {
        const find = item.find((img) => img.no === no)
        if (find) {
          coverPath = find.url
        }
      })
      if (this.posterStyle === 1) {
        await this.drawPushPoster_1(coverPath)
      } else if (this.isLive) {
        await this.drawLivePoster(coverPath)
      } else {
        await this.drawPushPoster(coverPath)
      }

      this.showPosterImage = true
      this.loading = false
      uni.hideLoading()
    },
    close(event) {
      if (event.target.id === 'spreadPoster') {
        this.$emit('close')
      }
    },
    // 超出内容自动换行的文字(暂时只支持两行)
    getWordBreakText(ctx, content, maxLength, x, y, lineHieght, isFirst = false) {
      // 超出宽度换行
      if (ctx.measureText(content).width > maxLength) {
        let drawText = ''
        let drawIndex = 0 // 记录开始超出宽度的文字的索引
        for (let i = 0; i < content.length; i++) {
          drawText += content[i]
          if (ctx.measureText(drawText).width > maxLength) {
            drawIndex = !drawIndex ? i : drawIndex
          }
        }
        if (isFirst) {
          //  渲染一行，用...
          ctx.fillText(content.substring(0, drawIndex) + '...', x, y - lineHieght / 2)
        } else {
          // 渲染第一行
          ctx.fillText(content.substring(0, drawIndex), x, y - lineHieght / 2)
          // 渲染第二行
          ctx.fillText(content.substring(drawIndex, content.length), x, y + lineHieght / 2)
        }
        return
      }
      // 否则直接渲染
      ctx.fillText(content, x, y)
    },
    getBgBtnColor() {
      return `linear-gradient(180deg, ${bgColorMap[this.colorIndex]['btnBg'][0]}, ${bgColorMap[this.colorIndex]['btnBg'][1]})`
    },
    getBtnTextColor() {
      return `${bgColorMap[this.colorIndex]['btnTextBg']}`
    },
    /**
     * 绘画推广海报，
     *@param articleData 文章信息
     *@return void
     * */
    async drawPushPoster(coverPath) {
      return new Promise(async (resolve, reject) => {
        const scale = 3
        const { path, width, height } = await getImageInfo(coverPath, '封面')
        // 计算出ui设计图的比例封面尺寸
        const coverUiWidth = 210 * scale //210是ui设计稿封面的宽度，算出缩放后的封面高度
        const coverUiHeight = (coverUiWidth * height) / width
        const coverY = 86 * scale
        const coverX = 29 * scale
        const posterWidth = (this.canvasWidth = 268 * scale),
          posterHeight = (this.canvasHeight = 185 * scale + coverUiHeight) // 185是除去海报封面加起来的高度 + 缩放后的封面高度 = 海报总高度

        const ctx = uni.createCanvasContext('postCanvas', this)
        // 渐变背景
        const clg = this.createLinearGradient(
          ctx,
          posterHeight,
          bgColorMap[this.colorIndex]['borderClg'][0],
          bgColorMap[this.colorIndex]['borderClg'][1]
        )
        ctx.fillStyle = clg
        ctx.fillRect(0, 0, posterWidth, posterHeight)
        ctx.save()

        // 优惠宝LOGO
        const logo = await getImageInfo(this.logo, '优惠宝LOGO')
        ctx.drawImage(logo.path, 13 * scale, 8 * scale, 42 * scale, 15 * scale)

        // 渐变卡片倾斜背景
        let cardX = 22 * scale,
          cardY = (33 - 9) * scale,
          cardWidth = 225 * scale,
          cardHeight = 121 * scale + coverUiHeight
        ctx.translate(cardX + 0.5 * cardWidth, cardY + 0.5 * cardHeight)
        ctx.rotate((-3 * Math.PI) / 180)
        ctx.translate(-(cardX + 0.5 * cardWidth), -(cardY + 0.5 * cardHeight))
        const cardClg = this.createLinearGradient(
          ctx,
          cardHeight,
          bgColorMap[this.colorIndex]['cardClg'][0],
          bgColorMap[this.colorIndex]['cardClg'][1]
        )
        drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 6 * scale, cardClg)
        // 卡片
        ctx.restore()
        ctx.save()
        cardY = 33 * scale
        ctx.fillStyle = '#ffffff'
        drawRoundedRect(ctx, cardX, cardY, cardWidth, cardHeight, 6 * scale)
        ctx.setFillStyle('#ffffff')
        ctx.fillRect(cardX, cardY, cardWidth, cardHeight)
        ctx.restore()
        // 门票样式
        // 左圆
        const lr = 5
        drawCircle(ctx, (17 + lr) * scale, (73 + lr) * scale, lr * scale, bgColorMap[this.colorIndex]['circleBg'][0])
        // 右圆
        drawCircle(ctx, (242 + lr) * scale, (73 + lr) * scale, lr * scale, bgColorMap[this.colorIndex]['circleBg'][1])
        // 虚线
        this.drawDashed(ctx, scale)
        // 头像
        if (this.avatarUrl) {
          ctx.save()
          const r = 13
          drawCircle(ctx, (36 + r) * scale, (43 + r) * scale, r * scale)
          ctx.clip()
          try {
            const avatarUrl = handlePath(this.avatarUrl)
            const avatar = await getImageInfo(avatarUrl, '头像')
            if (avatar) {
              ctx.drawImage(avatar.path, 36 * scale, 43 * scale, 26 * scale, 26 * scale)
              ctx.restore()
            }
          } catch (e) {}
        }
        // 封面
        ctx.save()
        drawRoundedRect(ctx, coverX, coverY, coverUiWidth, coverUiHeight, 6 * scale)
        ctx.drawImage(path, coverX, coverY, coverUiWidth, coverUiHeight)
        ctx.restore()
        // 名字
        ctx.fillStyle = '#161616'
        let fontSize = 10 * scale
        ctx.font = `${fontSize}px Microsoft YaHei`
        const nameText = this.nickName
        if (this.isBusinessUser) {
          this.getWordBreakText(ctx, nameText, 450, 69 * scale, 54 * scale, 10 * scale, true)
          ctx.fillStyle = '#7f7f7f'
          ctx.font = `${9 * scale}px Microsoft YaHei`
          this.getWordBreakText(ctx, this.userInfo.orgNo, 450, 69 * scale, 68 * scale, 10 * scale)
        } else {
          this.getWordBreakText(ctx, nameText, 450, 69 * scale, 62 * scale, 10 * scale, true)
        }

        // 邀您参与
        ctx.fillStyle = '#161616'
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.fillText('邀您参与~', 193 * scale, 64 * scale)
        // 长按识别小程序
        fontSize = 12 * scale
        ctx.font = `normal bold ${fontSize}px Microsoft YaHei`
        ctx.fillText('长按识别小程序', 47 * scale, 118 * scale + coverUiHeight)
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.fillText('抢先领取', 47 * scale, 136 * scale + coverUiHeight)
        ctx.fillStyle = '#F49712'
        ctx.fillText('活动福利~', 96 * scale, 136 * scale + coverUiHeight)
        // 您的专属优惠社区
        ctx.fillStyle = '#ffffff'
        ctx.fillText('您的专属优惠社区', 94 * scale, 175 * scale + coverUiHeight)

        // 二维码圆形背景
        ctx.save()
        const r = 40
        drawCircle(ctx, 199 * scale, 111 * scale + coverUiHeight, r * scale, '#FFFFFF')
        ctx.restore()
        // 二维码
        const qrcode = await getImageInfo(this.qrCodeImg, '二维码')
        ctx.drawImage(qrcode.path, 164 * scale, 75 * scale + coverUiHeight, 70 * scale, 70 * scale)

        ctx.draw()

        // 画布转成图片
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId: 'postCanvas',
              success: (res) => {
                this.posterUrl = res.tempFilePath
                resolve(this.posterUrl)
              },
              fail: function (err) {
                console.log('canvasToTempFilePath', err)
                reject(err)
              }
            },
            this
          )
        }, 200)
      })
    },
    async drawPushPoster_1(coverPath) {
      return new Promise(async (resolve, reject) => {
        const scale = 3
        const { path, width, height } = await getImageInfo(coverPath, '封面')
        // 计算出ui设计图的比例封面尺寸
        const coverUiWidth = 268 * scale //210是ui设计稿封面的宽度，算出缩放后的封面高度
        const coverUiHeight = coverUiWidth / (width / height)
        const coverY = 0
        const coverX = 0
        ;(this.canvasWidth = coverUiWidth), (this.canvasHeight = coverUiHeight) // 185是除去海报封面加起来的高度 + 缩放后的封面高度 = 海报总高度

        const ctx = uni.createCanvasContext('postCanvas', this)

        // 封面
        ctx.save()
        drawRoundedRect(ctx, coverX, coverY, coverUiWidth, coverUiHeight, 0)
        ctx.drawImage(path, coverX, coverY, coverUiWidth, coverUiHeight)
        ctx.restore()

        // 二维码圆形背景
        ctx.save()
        const r = 34
        drawCircle(ctx, r * scale + 40, coverUiHeight - r * scale - 150, r * scale, '#FFFFFF')
        ctx.restore()
        // 二维码
        const qrcode = await getImageInfo(this.qrCodeImg, '二维码')
        ctx.drawImage(qrcode.path, (r - 30) * scale + 40, coverUiHeight - (r + 30) * scale - 150, 60 * scale, 60 * scale)

        // 头像
        if (this.avatarUrl) {
          const bottom = this.isBusinessUser ? 60 : 80
          ctx.save()
          const r = 8
          drawCircle(ctx, (18 + r) * scale, coverUiHeight - (r * scale + bottom), r * scale)
          ctx.clip()
          const avatarUrl = handlePath(this.avatarUrl)
          try {
            const avatar = await getImageInfo(avatarUrl, '头像')
            if (avatar) {
              ctx.drawImage(avatar.path, 18 * scale, coverUiHeight - (r * 2 * scale + bottom), r * 2 * scale, r * 2 * scale)
              ctx.restore()
            }
          } catch (e) {}
        }
        // 名字
        ctx.fillStyle = '#fff'
        const fontSize = 10 * scale
        ctx.font = `${fontSize}px Microsoft YaHei`
        const nameText = this.nickName

        if (this.isBusinessUser) {
          this.getWordBreakText(ctx, nameText, 450, 38 * scale, coverUiHeight - 80, 10 * scale)

          ctx.font = `${8 * scale}px Microsoft YaHei`
          this.getWordBreakText(ctx, this.userInfo.orgNo, 450, 38 * scale, coverUiHeight - 44, 10 * scale)
        } else {
          this.getWordBreakText(ctx, nameText, 450, 38 * scale, coverUiHeight - 92, 10 * scale)
        }

        ctx.draw()

        // 画布转成图片
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId: 'postCanvas',
              success: (res) => {
                this.posterUrl = res.tempFilePath
                resolve(this.posterUrl)
              },
              fail: function (err) {
                console.log('canvasToTempFilePath', err)
                reject(err)
              }
            },
            this
          )
        }, 200)
      })
    },
    /**
     * 绘画直播海报，
     *@param articleData 文章信息
     *@return void
     * */
    async drawLivePoster(coverPath) {
      return new Promise(async (resolve, reject) => {
        const scale = 3
        const { path, width, height } = await getImageInfo(coverPath, '封面')
        // 计算出ui设计图的比例封面尺寸
        const coverUiWidth = 300 * scale //210是ui设计稿封面的宽度，算出缩放后的封面高度
        const coverUiHeight = (coverUiWidth * height) / width
        const coverY = 50 * scale
        const coverX = 13 * scale
        const posterWidth = (this.canvasWidth = 325 * scale),
          posterHeight = (this.canvasHeight = 148 * scale + coverUiHeight) // 185是除去海报封面加起来的高度 + 缩放后的封面高度 = 海报总高度

        const ctx = uni.createCanvasContext('postCanvas', this)
        // 透明背景圆角
        ctx.save()
        ctx.fillStyle = 'rgba(255, 255, 255, 0)'
        ctx.fillRect(0, 0, posterWidth, posterHeight)
        ctx.restore()
        // 渐变背景
        ctx.save()
        const clg = this.createLinearGradient(
          ctx,
          posterHeight,
          bgColorMap[this.colorIndex]['borderClg'][0],
          bgColorMap[this.colorIndex]['borderClg'][1]
        )
        ctx.fillStyle = clg
        drawRoundedRect(ctx, 0, 0, posterWidth, posterHeight, 0, clg)
        ctx.restore()
        // 背景圆
        ctx.save()
        ctx.beginPath()
        ctx.setFillStyle('rgba(0,0,0,0)')
        ctx.rect(0, posterHeight - 270 * scale, posterWidth, 160 * scale)
        ctx.fill()
        ctx.closePath()
        ctx.clip()
        const bgr = 300
        drawCircle(ctx, (bgr / 2 + 10) * scale, posterHeight - -80 * scale, bgr * scale, bgColorMap[this.colorIndex]['liveCircleBg'])
        ctx.restore()
        // 封面
        ctx.save()
        drawRoundedRect(ctx, coverX, coverY, coverUiWidth, coverUiHeight, 13 * scale)
        ctx.drawImage(path, coverX, coverY, coverUiWidth, coverUiHeight)
        ctx.restore()
        // 算出头像+名字+邀您参与的总长度 然后算出居中的头像x
        const hr = 13 // 头像半径
        const hd = 2 * hr
        const name = this.nickName
        ctx.font = `14px Microsoft YaHei`
        const businessOrgNoWidth = ctx.measureText(this.userInfo.orgNo).width
        let nameWidth = ctx.measureText(name).width
        nameWidth = nameWidth > 160 ? 160 : nameWidth
        nameWidth = nameWidth > businessOrgNoWidth ? nameWidth : businessOrgNoWidth
        const inviteTextWidth = ctx.measureText('邀您参与~').width
        const sumWidth = hd + 7 + nameWidth + 24 + inviteTextWidth
        const hx = (posterWidth / scale - sumWidth) / 2
        // 头像
        ctx.save()
        drawCircle(ctx, (hx + hr) * scale, (14 + hr) * scale, hr * scale)
        ctx.clip()
        try {
          const avatarUrl = handlePath(this.avatarUrl)
          const avatar = await getImageInfo(avatarUrl, '头像')
          ctx.drawImage(avatar.path, hx * scale, 14 * scale, 26 * scale, 26 * scale)
          ctx.restore()
        } catch (e) {}
        // 名字
        ctx.fillStyle = '#ffffff'
        let fontSize = 14 * scale
        ctx.font = `normal bold ${fontSize}px Microsoft YaHei`
        const nameX = hx + hd + 7
        if (nameWidth >= 160) {
          this.getWordBreakText(ctx, name, 450, nameX * scale, 25 * scale, 10 * scale, true)
        } else {
          ctx.fillText(name, nameX * scale, 25 * scale)
        }
        ctx.font = `normal bold ${13 * scale}px Microsoft YaHei`
        ctx.fillText(this.userInfo.orgNo, nameX * scale, 41 * scale)
        // 一杠
        const gangX = nameX + nameWidth + 11
        ctx.fillText('|', gangX * scale, 33 * scale)
        // 邀您参与
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.fillText('邀您参与~', (gangX + 14) * scale, 33 * scale)
        // 底部背景
        ctx.save()
        const footerBgImage = await getImageInfo(this.footerBg, '底部背景')
        ctx.drawImage(footerBgImage.path, 0, this.canvasHeight - 133 * scale, posterWidth, 133 * scale)
        ctx.restore()
        // 二维码背景
        ctx.save()
        ctx.beginPath()
        ctx.lineWidth = 20
        ctx.fillStyle = '#ffffff'
        ctx.strokeStyle = bgColorMap[this.colorIndex]['liveCircleBg']
        const qrbgr = 52.5
        ctx.arc((110 + qrbgr) * scale, posterHeight - (58 + qrbgr) * scale, qrbgr * scale, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
        ctx.closePath()
        ctx.restore()
        // 二维码
        const qrcode = await getImageInfo(this.qrCodeImg, '二维码')
        ctx.drawImage(qrcode.path, 114 * scale, posterHeight - 158 * scale, 95 * scale, 95 * scale)
        // 长按识别小程序
        fontSize = 13 * scale
        ctx.font = `normal bold ${fontSize}px Microsoft YaHei`
        ctx.fillText('长按识别小程序', 57 * scale, posterHeight - 36 * scale)
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.fillText('抢先领取', 158 * scale, posterHeight - 36 * scale)
        // 直播福利背景
        let fuliBgX = 213
        for (let i = 0; i < 4; i++) {
          ctx.save()
          drawRoundedRect(ctx, fuliBgX * scale, posterHeight - 48 * scale, 14 * scale, 15 * scale, 2 * scale)
          fuliBgX += 16
          ctx.restore()
        }
        ctx.fillStyle = '#ED2C2A'
        fontSize = 10 * scale
        ctx.font = `normal bold ${fontSize}px Microsoft YaHei`
        ctx.fillText('直', 215 * scale, posterHeight - 37 * scale)
        ctx.fillText('播', 231 * scale, posterHeight - 37 * scale)
        ctx.fillText('福', 246.5 * scale, posterHeight - 37 * scale)
        ctx.fillText('利', 262.5 * scale, posterHeight - 37 * scale)
        if (this.liveShowConfig && this.liveShowConfig.startTime) {
          // 直播图标
          const liveIcon = await getImageInfo(this.liveIcon, '直播图标')
          ctx.drawImage(liveIcon.path, 79 * scale, posterHeight - 28 * scale, 19 * scale, 14 * scale)
          // 直播时间
          ctx.fillStyle = '#ffffff'
          fontSize = 17 * scale
          ctx.font = `normal bold ${fontSize}px Microsoft YaHei`
          const liveTime = uni.$u.timeFormat(this.liveShowConfig.startTime, 'hh:MM')
          ctx.fillText(liveTime, 102 * scale, posterHeight - 15 * scale)
          fontSize = 12 * scale
          ctx.font = `${fontSize}px Microsoft YaHei`
          const liveDate = uni.$u.timeFormat(this.liveShowConfig.startTime, 'yyyy/mm/dd')
          ctx.fillText(liveDate, 156 * scale, posterHeight - 17 * scale)
          ctx.fillText('开播', 225 * scale, posterHeight - 17 * scale)
        }
        ctx.draw()

        // 画布转成图片
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId: 'postCanvas',
              success: (res) => {
                this.posterUrl = res.tempFilePath
                resolve(this.posterUrl)
              },
              fail: function (err) {
                console.log('canvasToTempFilePath', err)
                reject(err)
              }
            },
            this
          )
        }, 200)
      })
    },
    createLinearGradient(ctx, height, color1, color2) {
      const clg = ctx.createLinearGradient(0, 0, 0, height)
      clg.addColorStop(0, color1) // 第一个参数可以设定渐变位置 数字0~1之间
      clg.addColorStop(1, color2)
      return clg
    },
    saveAndCopy() {
      if (this.copyText) {
        uni.setClipboardData({
          data: this.copyText
        })
      }
      saveDraw(this.posterUrl)
    },
    // 画虚线
    drawDashed(ctx, scale) {
      ctx.beginPath()
      ctx.lineWidth = 1 * scale
      ctx.strokeStyle = '#CFCFCF'
      ctx.setLineDash([3, 4])
      ctx.moveTo(33 * scale, 78 * scale)
      ctx.lineTo(235 * scale, 78 * scale)
      ctx.stroke()
      ctx.closePath()
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  position: fixed;
  background: rgba(0, 0, 0, 0.5);
  width: 100vw;
  height: 100vh;
  z-index: 999;
  left: 0;
  top: 0;
  box-sizing: border-box;
}
.posterImage {
  margin-top: 77rpx;
  width: 535rpx;
  margin: 77rpx 108rpx 20rpx 108rpx;
}
.share-text {
  width: 535rpx;
  background: #d4d4d4;
  border-radius: 12rpx;
  padding-bottom: 34rpx;
  margin: 0 108rpx 35rpx 108rpx;
  .title {
    display: flex;
    align-items: center;
    justify-content: center;
    padding-top: 27rpx;
    font-weight: bold;
    margin-bottom: 30rpx;
    span {
      margin: 0 32rpx;
    }
    .line {
      width: 74rpx;
      height: 1rpx;
      background: #000000;
    }
  }
  .message {
    padding: 0 52rpx;
    font-size: 24rpx;
    color: #3a3a3a;
    white-space: pre-line;
  }
}
.save-btn {
  display: flex;
  justify-content: center;
  margin-bottom: 61rpx;
}
.poster-swiper {
  .poster-group {
    padding: 0 29.5rpx;
    display: flex;
    > div {
      position: relative;
      font-size: 0;
      margin: 0 11.5rpx;
      .img-mark {
        position: absolute;
        width: 150rpx;
        height: 267rpx;
        left: 0;
        top: 0;
        background: #a0a0a0;
        opacity: 0.5;
      }
      > img {
        width: 150rpx;
        height: 267rpx;
        background: #707070;
      }
    }
  }
}
</style>

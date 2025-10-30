<template>
  <view class="main">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <canvas
      style="z-index: 688; position: absolute; left: -2000px"
      :style="{ width: canvasWidth + 'px', height: canvasHeight + 'px' }"
      canvas-id="postCanvas"
    ></canvas>
    <img :src="posterUrl" class="posterUrl" mode="widthFix" v-if="posterUrl" />

    <!-- 底部按钮 -->
    <view class="op-bg-fff foot_btn" v-if="!loading">
      <view class="op-flex foot_btn-container">
        <button class="op-flex-xy-center op-m-r-20 foot_btn-container-button" @click="savePoster">保存海报</button>
        <button class="op-flex-xy-center foot_btn-container-button" @click="showShareImageMenu">直接分享</button>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { objectToQuery, handlePath } from '@/utils/tools'
import { getImageInfo, drawRoundedRect, drawCircle, saveDraw } from '@/pages-activity/static/tools'
import { getQrCodeCreate } from '@/pages-activity/static/index'
export default {
  name: 'StaffSharePage',
  data() {
    return {
      activityId: '',
      canvasWidth: '',
      canvasHeight: '',
      qrCodeImg: '',
      loading: false,
      posterUrl: '',
      businessUserInfo: null,
      isForeginManage: null,
      activityBusinessSignupInfo: null,
      coverImg: '',
      source: '',
      speechData: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityInfo', 'activityDetailInfo']),
    activityName() {
      return this.activityInfo?.name || this.activityDetailInfo?.name
    },
    shareData() {
      return {
        shareType: 'activity',
        activityId: this.activityId,
        title: this.activityInfo?.name,
        speechData: this.speechData || {},
        image: this.posterUrl || this.coverImg
      }
    }
  },
  methods: {
    onShareAppMessage() {
      // pages-activity/admin/index/index.vue
      const params = {
        activityId: this.activityId
      }
      const url = `/pages-activity/admin/index/index?${objectToQuery(params)}`
      return {
        title: '邀请员工注册',
        path: url,
        imageUrl: this.posterUrl
      }
    },
    async getActivityUi() {
      uni.showLoading({
        title: '正在获取活动信息'
      })
      const { status, data } = await this.$http('activity/getActivityUi', { activityId: this.activityId })
      if (!status || !data) {
        return
      }
      this.coverImg = handlePath(data.employeeInviteTemplate)
      console.log('coverImg---', this.coverImg)
      uni.hideLoading()
    },
    async createQrCode() {
      if (!this.activityId) {
        this.$Toast('活动基础信息获取失败，无法生成海报，请尝试重新进入当前页面或小程序')
        return
      }
      uni.showLoading({
        title: '正在生成二维码'
      })
      const page = 'pages-activity/admin/index/index'
      const { qrcodeUrl } = await getQrCodeCreate(
        page,
        { activityId: this.activityId },
        {
          autoColor: false,
          lineColorR: '0',
          lineColorG: '0',
          lineColorB: '0',
          width: 430
        }
      )
      uni.hideLoading()
      if (!qrcodeUrl) {
        return this.$Toast('生成失败')
      }
      this.qrCodeImg = handlePath(qrcodeUrl)
      console.log(this.qrCodeImg, 'qrcode')
    },
    async createPoster(coverPath) {
      uni.showLoading({
        title: '生成海报中'
      })
      await this.draw(coverPath)
      setTimeout(() => {
        uni.hideLoading()
      }, 1000)
    },
    /**
     * 绘画海报，
     *@param articleData 文章信息
     *@return void
     * */
    async draw(coverPath) {
      return new Promise(async (resolve, reject) => {
        const scale = 4
        const cover = await getImageInfo(coverPath)
        // 计算出ui设计图的比例封面尺寸
        const coverUiWidth = (this.canvasWidth = 300 * scale) //210是ui设计稿封面的宽度，算出缩放后的封面高度
        const coverUiHeight = (coverUiWidth * cover.height) / cover.width
        this.canvasHeight = coverUiHeight + 100 * scale
        const ctx = uni.createCanvasContext('postCanvas', this)
        ctx.save()
        // 圆角容器
        drawRoundedRect(ctx, 0, 0, coverUiWidth, this.canvasHeight, 0, '#ffffff')
        // 封面
        ctx.drawImage(cover.path, 0, 0, coverUiWidth, coverUiHeight)
        ctx.restore()

        // 二维码背景
        ctx.save()
        const r = 48
        const qrBgY = this.canvasHeight - (125 - r) * scale
        drawCircle(ctx, (26 + r) * scale, qrBgY, r * scale, '#FFFFFF')
        ctx.restore()
        // 二维码
        const qrcode = await getImageInfo(this.qrCodeImg)
        const qrY = this.canvasHeight - (165 - r) * scale
        ctx.drawImage(qrcode.path, 36 * scale, qrY, 75 * scale, 75 * scale)
        // 名字
        ctx.fillStyle = '#111111'
        let fontSize = 15 * scale
        ctx.font = `normal ${fontSize}px PingFang`
        ctx.fillText('长按识别二维码', 138 * scale, this.canvasHeight - 70 * scale)
        ctx.fillStyle = '#414141'
        ctx.font = `normal bold ${fontSize + 20}px Microsoft YaHei`
        ctx.fillText('进入员工端后台', 138 * scale, this.canvasHeight - 48 * scale)
        // 活动名字
        fontSize = 9 * scale
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.beginPath()
        ctx.textAlign = 'center'
        ctx.fillStyle = '#111111'
        const str = `《${this.activityName}》`
        // ctx.fillText(`${str}`,150/2 * scale,this.canvasHeight - (19 * scale), 400);
        this.dealCharacter(ctx, str, scale)
        ctx.fillStyle = '#E0DFDF'
        ctx.textAlign = 'left'
        const text = '此二维码仅限管理员或欧派员工使用'
        const tipsBgWidth = 137
        ctx.fillRect(138 * scale, this.canvasHeight - 32 * scale, tipsBgWidth * scale, 13 * scale)
        fontSize = 8 * scale
        ctx.font = `${fontSize}px Microsoft YaHei`
        ctx.fillStyle = '#545556'
        ctx.fillText(text, 143 * scale, this.canvasHeight - 23 * scale)

        ctx.draw()

        // 画布转成图片
        setTimeout(() => {
          uni.canvasToTempFilePath(
            {
              canvasId: 'postCanvas',
              success: (res) => {
                this.posterUrl = res.tempFilePath
                console.log('posterUrl', this.posterUrl)
                resolve(this.posterUrl)
              },
              fail: function (err) {
                reject(err)
              }
            },
            this
          )
        }, 200)
      })
    },
    // 字符超过宽度换行
    dealCharacter(context, text, scale) {
      const chr = text.split('') //这个方法是将一个字符串分割成字符串数组
      let temp = ''
      let row = []
      for (let a = 0; a < chr.length; a++) {
        if (context.measureText(temp).width < 450) {
          temp += chr[a]
        } else {
          a-- //这里添加了a-- 是为了防止字符丢失，效果图中有对比
          row.push(temp)
          temp = ''
        }
      }
      row.push(temp)
      //如果数组长度大于2 则截取前两个
      if (row.length > 2) {
        const rowCut = row.slice(0, 2)
        const rowPart = rowCut[1]
        let test = ''
        const empty = []
        for (let a = 0; a < rowPart.length; a++) {
          if (context.measureText(test).width < 450) {
            test += rowPart[a]
          } else {
            break
          }
        }
        empty.push(test)
        const group = empty[0] + '...' //这里只显示两行，超出的用...表示
        rowCut.splice(1, 1, group)
        row = rowCut
      }
      for (let b = 0; b < row.length; b++) {
        context.fillText(row[b], (150 / 2) * scale, this.canvasHeight - 22 * scale + b * 40, 450)
      }
    },
    onShareConfirm() {},
    savePoster() {
      if (!this.posterUrl) {
        return this.$Toast('暂无海报！')
      }
      saveDraw(this.posterUrl)
    },
    showShareImageMenu() {
      if (!this.posterUrl) {
        return this.$Toast('暂无海报！')
      }
      wx.downloadFile({
        url: this.posterUrl,
        success: (res) => {
          wx.showShareImageMenu({
            path: res.tempFilePath,
            fail: (res) => {
              console.log('wx.showShareImageMenu fail')
              console.log(res)
              if (res.errMsg.indexOf('deny') !== -1 || res.errMsg.indexOf('denied') !== -1) {
                this.$Toast('保存相册失败，请设置权限！')
              } else {
                this.$Toast('保存相册失败，请重试！')
              }
            }
          })
        },
        fail: (res) => {
          console.log('wx.downloadFile fail')
          console.log(res)
          wx.showShareImageMenu({
            path: this.posterUrl,
            fail: (res) => {
              console.log('wx.showShareImageMenu fail')
              console.log(res)
              if (res.errMsg.indexOf('deny') !== -1 || res.errMsg.indexOf('denied') !== -1) {
                this.$Toast('保存相册失败，请设置权限！')
              } else {
                this.$Toast('保存相册失败，请重试！')
              }
            }
          })
        }
      })
    }
  },
  async onLoad(query) {
    this.activityId = query.activityId || this.activityInfo?.id
    console.log('onLoad this.activityId', this.activityId)
    console.log('onLoad this.activityInfo', this.activityInfo)
    await this.getActivityUi()
    await this.createQrCode()
    this.createPoster(this.coverImg)
  }
}
</script>

<style scoped lang="scss">
.main {
  /* background: rgba(0, 0, 0, 0.5); */
  background: #ffffff;
  /* padding-top: 80rpx; */
  min-height: 100vh;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  flex-direction: column;
}
.qrcode {
  width: 400rpx;
  height: 400rpx;
}
.posterUrl {
  /* width: 600rpx; */
  width: 100%;
  height: 100%;
  margin-bottom: 78rpx;
}
.foot_btn {
  position: fixed;
  bottom: 0;
  z-index: 9;
  width: 100%;
  border-top: 1rpx solid #bdbdbd;
  &-container {
    width: 670rpx;
    margin: 20rpx auto;
    &-button {
      width: 280rpx;
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      color: #ffffff;
      background-color: #f58e18;
      border-radius: 40rpx;
    }
    &-share {
      width: 670rpx;
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      color: #ffffff;
      background-color: #f58e18;
      border-radius: 40rpx;
    }
  }
}
</style>

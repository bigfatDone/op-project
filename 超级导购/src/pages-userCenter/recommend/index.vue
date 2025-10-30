<template>
  <view class="pages__recommend op_main op_flex op-flex-column op_min_height100">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <template v-if="isLoadEnd">
      <view class="op_flex op_position_relative share_bg_box" :style="topBoxHeight">
        <image class="op_col_12 share_bg_img" :style="topBoxHeight" :src="imgNoCdn + shareDir + 'bg.png'"></image>
        <view class="op_position_absolute op_top_left0 op_width_100 op_zindex9" :style="topBoxHeight">
          <view class="op_flex op_position_relative posterCanvas_box">
            <canvas class="" canvas-id="posterCanvas" id="posterCanvas"></canvas>
            <view class="poster_box op_position_relative op_flex op_zindex9" v-if="posterCanvasUrl">
              <image class="poster_image" :src="posterCanvasUrl" :show-menu-by-longpress="true"></image>
            </view>
          </view>
        </view>
      </view>
      <view class="op_flex1">
        <PosterShare class="op_col_12 posterShare" :isLoadEnd="posterCanvasUrl ? true : false" :menuList="shareMenuList" />
      </view>
    </template>
    <NoData :desc="!isLoadEnd ? '数据加载中..' : '暂无数据'" :isLoading="!isLoadEnd" v-else />
  </view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
import NoData from '../components/NoData'
import PosterShare from '../components/PosterShare'
import { handlePath } from '@/utils/tools'
export default {
  components: {
    NoData,
    PosterShare
  },
  mixins: [CommonMixin],
  data() {
    return {
      isLoadEnd: false,
      query: null,
      shareDir: 'miniprogram/userCenter/member-v2/recommend/poster_share/',
      topBoxHeight: ' height: 1145rpx;',
      posterCanvasWidth: 287,
      posterCanvasHeight: 525.5,
      posterCanvasUrl: '',
      // 仅店长的菜单
      dianzhangMenu: {
        title: '生成并保存',
        description: '门店二维码',
        type: 'saveQrcode',
        image: '1.png',
        url: ''
      },
      shareMenuList: [
        {
          title: '保存海报',
          type: 'savePoster',
          image: '2.png',
          url: ''
        },
        {
          title: '小程序分享',
          type: 'toShare',
          image: '3.png',
          url: '',
          appId: 'wx3713b1d8b100b0be'
        }
      ],
      pcCmsId: '',
      posterUrl: ''
    }
  },
  computed: {
    isDianzhang() {
      return this?.userInfo?.positionType === 'dianzhang'
    }
  },
  methods: {
    // 绘制canvas
    async drawCanvas() {
      this.posterCanvasUrl = ''
      const logoImage = await this.getImage(this.posterUrl)
      // // 设置canvas宽高为背景宽高
      const logoImage_width = this.systemInfo.screenWidth * 2 - 88 * 2
      const logoImage_height = (logoImage_width * 1051) / 574
      this.posterCanvasWidth = logoImage_width / 2
      this.posterCanvasHeight = logoImage_height / 2

      const context = uni.createCanvasContext('posterCanvas')
      context.fillRect(0, 0, this.posterCanvasWidth, this.posterCanvasHeight)
      // 设置背景
      context.drawImage(logoImage.path, 0, 0, this.posterCanvasWidth, this.posterCanvasHeight)

      // 设置文案
      const fontSize = 12
      context.setFillStyle('#FFFFFF')
      context.setFontSize(fontSize)
      const rowX = this.posterCanvasWidth * 0.28
      const rowY = this.posterCanvasHeight - 30

      context.fillText('长按识别 | 免费换好礼', rowX, rowY)

      const { path, query } = this.setMiniprogramShareData('mtdsUserId', false)
      const qrcodeUrl = await this.qrCodeCreate(path, query)

      if (qrcodeUrl) {
        context.beginPath()
        const qrcodeWidth = 156 / 2
        const qrcodeX = this.posterCanvasWidth / 2
        const qrcodeY = this.posterCanvasHeight - 100
        context.arc(qrcodeX, qrcodeY, qrcodeWidth / 2, 0, 2 * Math.PI)
        context.fill()
        context.clip()
        const qrcodeImg = await this.getImage(this.imgNoCdn + qrcodeUrl)
        context.drawImage(qrcodeImg.path, qrcodeX - qrcodeWidth / 2, qrcodeY - qrcodeWidth / 2, qrcodeWidth, qrcodeWidth)
      }

      context.draw()
    },
    // 下载canvas数据
    downloadPosterUrl() {
      return new Promise(async (resolve) => {
        this.posterCanvasUrl = await this.getCanvasUrl('posterCanvas')
        console.log('this.posterCanvasUrl = ', this.posterCanvasUrl)
        const [id1, id2] = this.isDianzhang ? [1, 2] : [0, 1]
        this.shareMenuList[id1].url = this.posterCanvasUrl
        const { path, query } = this.setMiniprogramShareData('mtdsUserId', true)
        this.shareMenuList[id2].url = `${path}?${query}`
        this.$forceUpdate()
        resolve(true)
      })
    },
    // 获取cms详情
    async getCmsInfo() {
      const { status, data } = await this.$http('material/getCmsInfo', {
        api: 'article-detail',
        id: this.query.cmsId
      })
      if (!status || !data) {
        return
      }
      this.posterUrl = data.bannerFileList && data.bannerFileList.length && handlePath(data.bannerFileList[0]['path'])
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }
      this.isLoadEnd = true
      this.$nextTick(async () => {
        // await this.userInfoInit({ isLogin: false, isReload: false })
        if (this.isDianzhang) {
          this.shareMenuList.unshift(this.dianzhangMenu)
        }
        uni.showLoading({ title: '数据加载中..' })
        await this.drawCanvas()
        uni.showLoading({ title: '数据加载中..' })
        this.$nextTick(async () => {
          setTimeout(async () => {
            await this.downloadPosterUrl()
            uni.hideLoading()
          }, 111)
        })
      })
    }
  },
  async onLoad(query) {
    this.query = query || null
    this.pcCmsId = query?.pcCmsId
    await this.getCmsInfo()
    setTimeout(async () => {
      this.initStart()
    }, 555)
  },
  async onShow() {}
}
</script>
<style lang="scss">
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';

.pages__recommend {
  background: #000000;
}
.share_bg_box {
  .share_bg_img {
    width: 750rpx;
    height: 1145rpx;
  }
}

.posterCanvas_box {
  margin: 94rpx 88rpx 0 88rpx;
  width: 574rpx;
  height: 1051rpx;
  #posterCanvas {
    width: 574rpx;
    height: 1051rpx;
    left: -10800rpx !important;
    background-color: #ffffff;
    top: -10800rpx !important;
  }
  .poster_box {
    width: 574rpx !important;
    height: 1051rpx !important;
  }
  .poster_image {
    position: relative;
    z-index: 9;
    width: 574rpx !important;
    height: 1051rpx !important;
  }
}
</style>

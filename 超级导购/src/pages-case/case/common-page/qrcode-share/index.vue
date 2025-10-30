<template>
  <view class="op-qrcode-share__pages">
    <template v-if="isLoadEnd && qrcodeUrl">
      <sl-image-custom width="100%" :src="shareMiddlePageLogo" mode="widthFix" :showLoading="false"></sl-image-custom>
      <view class="container">
        <view class="content op-m-x-lg">
          <view class="title">生成海报</view>
          <view class="op-flex op-flex-y-center op-flex-between" @click="qrCodeClick">
            <view class="desc">
              点击二维码生成海报，
              <br />
              或直接给客户扫码查看
            </view>
            <view>
              <sl-image-custom
                width="168rpx"
                height="168rpx"
                :src="handlePath(qrcodeUrl)"
                mode="widthFix"
                :showLoading="false"
              ></sl-image-custom>
            </view>
          </view>
          <view class="foot-right">
            <sl-image-custom width="85rpx" :setBgColor="false" :src="handSrc" mode="widthFix"></sl-image-custom>
          </view>
        </view>
        <view class="content op-m-x-lg op-m-t-lg">
          <view class="title">小程序分享</view>
          <view class="desc op-m-t-30">点击按钮分享客户</view>
          <view class="goto-miniprogram op-m-t-30" @click="gotoMiniprogramShare">去小程序分享</view>
          <view class="foot-right">
            <sl-image-custom width="85rpx" :setBgColor="false" :src="handSrc" mode="widthFix" :showLoading="false"></sl-image-custom>
          </view>
        </view>
      </view>
    </template>
    <u-empty v-else mode="list" :text="!isLoadEnd ? '加载中..' : '暂无数据'" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    <SharePoster ref="poster" :shareData="shareData" modeType="aiDesign" biType="aiDesign" limitBack="720"></SharePoster>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { handlePath, handleShareCommonData, objectToQuery, queryToObject } from '@/utils/tools'
import { OP_UC_MP_NAME, OP_UC_MP_APPID, OP_OBOLI_MP_NAME, OP_OBOLI_MP_APPID, OP_OBONI_MP_NAME, OP_OBONI_MP_APPID } from '@/utils/_var'
import { qrCodeCreate } from '@/pages-case/static/createPoster'
import SharePoster from '@/root-components/share-poster'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common`
export default {
  components: { SharePoster },
  mixins: [],
  data() {
    return {
      query: null,
      isLoadEnd: false,
      qrcodeUrl: '',
      mtdsUserId: '',
      pageUrl: '',
      shareMiddlePageLogo: `${imageOssPath}/share-middle-page.png`,
      handSrc: `${imageOssPath}/hand.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      if (this.query?.type === '720') {
        return {
          image: `${imageOssPath}/share-aiDesign-cover.png`,
          shareType: this.query.type,
          pageUrl: this.query.page,
          marketClassify: this.query.marketClassify,
          caseId: this.query?.caseId,
          businessType: this.query?.businessType,
          brandCode: this.query?.brandCode
        }
      }
      return {}
    }
  },
  methods: {
    handlePath,
    gotoMiniprogramShare() {
      // 此处适用720的参数，如有其他场景使用，需要进行改造
      // 判断是否为欧铂丽模块
      const isOboli = this.query?.marketClassify === 'ouboli' || this.query?.brandCode === 'OBL'
      const isOboni = this.query?.marketClassify === 'ouboni' || this.query?.brandCode === 'OBN'
      console.log('this.query', { ...this.query })
      console.log('isOboli', isOboli)
      console.log('isOboni', isOboni)
      const extraData = handleShareCommonData(
        {
          shareType: this.query.type,
          pageUrl: this.query.page,
          isMpShare: 'yes',
          fromApplication: 'sale-tool',
          caseId: this.query?.caseId,
          mtdsUserId: this.userInfo?.id,
          mtdsPositionType: this.userInfo?.positionType,
          businessType: this.query?.businessType
        },
        false,
        { isOboli }
      )
      let shareName = OP_UC_MP_NAME
      let sharePath = '/pages/saleTool/pages-case/case/720'
      let _appId = OP_UC_MP_APPID

      if (isOboli) {
        shareName = OP_OBOLI_MP_NAME
        _appId = OP_OBOLI_MP_APPID
        sharePath = 'pages/ouboli/case/Index'
        if (this.query?.type === '720') {
          sharePath = 'pages/ouboli/caseInfoPlugin/saleTool720/index'
        }
        extraData.toApplication = 'ihome-mp'
      }
      if (isOboni) {
        shareName = OP_OBONI_MP_NAME
        _appId = OP_OBONI_MP_APPID
        sharePath = 'pages-sale-tool/case/info/index'
        if (this.query?.type === '720') {
          sharePath = 'pages-sale-tool/case/720'
        }
        extraData.toApplication = 'ouboni-mp'
      }

      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 跳转应用： ${shareName}`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: _appId,
        path: sharePath,
        extraData,
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        // shortLink: '',
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {},
        complete: () => {}
      })
    },
    qrCodeClick() {
      this.$refs.poster.openPoster('POSTER')
    },
    // 测试生成二维码
    async qrCodeCreate(query) {
      if (!this.pageUrl) {
        return
      }
      const rs = await qrCodeCreate(this.shareData, {
        autoColor: false,
        isHyaline: false
      })
      this.qrcodeUrl = rs.qrcodeUrl
    }
  },
  async onLoad(query) {
    this.query = query
    this.pageUrl = decodeURIComponent(query.page) || ''
    const urlParams = this.pageUrl.split('?')
    const pageUrlQuery = queryToObject(urlParams[1])
    console.log('pageUrlQuery', pageUrlQuery)
    query.brandCode = pageUrlQuery.brandCode || ''
    await this.qrCodeCreate(query)
    this.isLoadEnd = true
  }
}
</script>
<style lang="scss" scoped>
.op-qrcode-share__pages {
  position: relative;
  .container {
    position: absolute;
    top: 448rpx;
    left: 0;
    right: 0;
  }
  .content {
    position: relative;
    background-color: #fff;
    border-radius: 18rpx;
    padding: 40rpx;
    .title {
      font-size: 42rpx;
      font-weight: 600;
      max-width: 300rpx;
      padding-right: 69rpx;
      color: #333;
      line-height: 1;
      position: relative;
      z-index: 1;
      &::after {
        content: '';
        position: absolute;
        height: 22rpx;
        background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
        border-radius: 11px;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: -1;
      }
    }
    .desc {
      font-size: 30rpx;
      font-weight: 400;
      color: #333333;
    }
    .goto-miniprogram {
      height: 104rpx;
      line-height: 104rpx;
      background: linear-gradient(90deg, #78b0ff 0%, #4378ff 100%);
      border-radius: 52rpx;
      font-size: 36rpx;
      font-weight: 600;
      color: #ffffff;
      text-align: center;
    }
    .foot-right {
      position: absolute;
      right: 0;
      bottom: 0;
    }
  }
}
</style>

<template>
  <view class="price-detail op-bg-fff">
    <view class="item op-p-lg op-m-b-base op-bg-fff">
      <div class="head-panel op-flex op-flex-xy-center op-m-b-lg">
        <div class="avatar op-m-r-lg">
          <u-image :src="dealTitle() ? handlePath(dealTitle().logo) : defaultHead" width="80rpx" height="80rpx" mode="aspectFill"></u-image>
        </div>
        <div class="info-panel op-flex-1 op-m-r-lg">
          <!-- <div class="title">{{ detail.title }}</div> -->
          <div class="title">{{ dealTitle() ? dealTitle().title : '' }}</div>
        </div>
      </div>
      <div class="op-p-b-20" v-if="detail.content && detail.content.materialContent">
        <u-text :text="detail.content.materialContent" align="left" :size="14" color="#000"></u-text>
      </div>
      <template v-if="detail.content && detail.content.imageVideoList && detail.content.imageVideoList.length">
        <MomentsPictures
          biType="moments-list"
          :previewImages="detail.content.imageVideoList"
          :coverImage="detail.coverImage"
        ></MomentsPictures>
      </template>
      <view class="op-flex op-flex-around">
        <div class="location op-flex-6 op-flex op-flex-y-center">
          <template v-if="detail.content && detail.content.locationInfo && detail.content.locationInfo.address">
            <u-icon name="map-fill" size="24rpx" color="#999"></u-icon>
            <span class="op-m-l-sm">{{ detail.content.locationInfo.address }}</span>
          </template>
        </div>
        <div class="foot-panel op-flex-1 op-flex op-flex-xy-center op-flex-end op-p-l-20">
          <u-icon name="heart-fill" color="#EB6253" size="28rpx"></u-icon>
          <div class="op-m-l-sm">{{ detail.counterInfo ? detail.counterInfo.praiseCount : 0 }}</div>
        </div>
      </view>
    </view>
    <view class="action-button safe-padding-bottom" v-if="articleId">
      <u-button type="primary" shape="circle" @click="onShare" color="#3c5efe" icon="share-fill">分享</u-button>
    </view>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import MomentsPictures from '@/pages-material/decoration-shooting/components/moments-pictures.vue'
import { handlePath, isImage, isVideo, objectToQuery } from '@/utils/tools'
import { DEFAULT_HEAD } from '@/utils/_var'
import env from '@/utils/env'
import { OP_OBOLI_MP_APPID, OP_OBONI_MP_APPID } from '@/utils/_var'

export default {
  components: { MomentsPictures },
  data() {
    return {
      detail: {},
      articleId: '',
      defaultHead: DEFAULT_HEAD
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    mtdsUserId({ userInfo }) {
      return userInfo?.id || ''
    }
  },
  onLoad(query) {
    this.articleId = query?.articleId || ''
    this.behaviorCreate(this.articleId)
    this.getArticleInfo()
  },
  methods: {
    handlePath,
    dealTitle() {
      const tagCodeList = this.detail?.tagCodeList || []
      const list = [
        { title: '欧派高颜整家定制', brand: 'brand_oppein', logo: 'miniprogram/userCenter/logo/oppein.png' },
        { title: '欧铂丽轻奢全案定制', brand: 'brand_oboli', logo: 'miniprogram/userCenter/logo/oboli.png' },
        { title: '欧铂尼整体家居', brand: 'brand_oboni', logo: 'miniprogram/userCenter/logo/oboni.png' },
        { title: '整装大家居', brand: 'brand_baunis', logo: 'miniprogram/userCenter/logo/baunis.png' },
        { title: '整装大家居', brand: 'brand_baunis_starhomes', logo: 'miniprogram/userCenter/logo/baunis.png' },
        { title: '意大利整体家居', brand: 'brand_miform', logo: 'miniprogram/userCenter/logo/miform.png' }
      ]
      return list.find((item) => tagCodeList && tagCodeList.includes(item.brand))
        ? list.find((item) => tagCodeList.includes(item.brand))
        : null
    },
    async behaviorCreate(id) {
      const { status, message } = await this.$http('business/saveBehavior', {
        businessType: 'cms_article',
        businessid: id,
        actionType: 'view',
        appType: 'C',
        appCode: env.appCode,
        subAppCode: env.subAppCode
      })
      if (!status) {
        this.$Toast(message)
        return
      }
    },
    async getArticleInfo() {
      try {
        uni.showLoading({
          title: '获取详情中'
        })
        const { status, data, message } = await this.$http('business/selectArticleInfo', {
          id: this.articleId
        })
        uni.hideLoading()
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }

        data.content = data.content && JSON.parse(data.content)
        if (data?.content?.imageVideoList) {
          data.content.imageList = data.content.imageVideoList
            .filter((items) => {
              return isImage(items.ossKey)
            })
            .map((items) => {
              return items.ossKey
            })
          data.content.videoList = data.content.imageVideoList
            .filter((items) => {
              return isVideo(items.ossKey)
            })
            .map((items) => {
              return items.ossKey
            })
        }
        data.tagCodeList = data.tagList.map((tag) => {
          return tag.tagCode
        })
        this.detail = data
      } catch (error) {
        throw new Error(error)
      }
    },
    async onShare() {
      const isOboli = this.detail.tagCodeList && this.detail.tagCodeList.includes('brand_oboli')
      const isOboni = this.detail.tagCodeList && this.detail.tagCodeList.includes('brand_oboni')

      // TODO 缓存预览数据返回ＩＤ
      const extraData = {
        mtdsUserId: this?.userInfo?.id,
        articleId: this.articleId,
        fromApplication: 'sale-tool',
        openType: 'appMessage',
        showShareHead: 'yes'
      }
      let appId = 'wx3713b1d8b100b0be'
      let path = 'pages/discover/pages-material-depot/decoration-shooting/detail'
      let shareName = '会员中心小程序'
      if (isOboli) {
        appId = OP_OBOLI_MP_APPID
        path = 'pages/ouboli/home/Index'
        shareName = '欧铂丽门户小程序'
      }
      if (isOboni) {
        appId = OP_OBONI_MP_APPID
        path = 'pages-discover/pages-material-depot/decoration-shooting/detail'
        shareName = '欧铂尼甄选小程序'
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 跳转应用： ${shareName}`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${path}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)
      wx.navigateToMiniProgram({
        appId,
        path,
        extraData,
        envVersion: env.envVersion, // develop:开发版/trial:体验版/release:正式版
        // shortLink: '', // 小程序链接，当传递该参数后，可以不传 appId 和 path。链接可以通过【小程序菜单】->【复制链接】获取。仅 verify=binding 支持
        success: () => {
          console.log('wx.openEmbeddedMiniProgram success', extraData)
        },
        fail: (err) => {
          console.log('wx.openEmbeddedMiniProgram fail', err)
        },
        complete: () => {
          console.log('wx.openEmbeddedMiniProgram complete')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.item {
  .avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 48rpx;
    background-color: #eee;
    overflow: hidden;
    border: 1px solid #eee;
  }
  .title {
    font-size: 30rpx;
    line-height: 40rpx;
    font-weight: 600;
    color: #0b0f23;
  }
  .location {
    font-size: 24rpx;
    color: #666666;
    line-height: 32rpx;
  }
  .view {
    word-wrap: none;
    font-size: 24rpx;
    font-weight: 400;
    color: #666666;
  }
  .foot-panel {
    font-size: 28rpx;
    color: #666666;
    line-height: 33rpx;
    .praise {
      padding-left: 4rpx;
    }
  }
}
.action-button {
  padding: 30rpx 60rpx;
  box-sizing: border-box;
  position: fixed;
  background-color: #ffffff;
  border-top: solid 1rpx #f5f5f5;
  width: 750rpx;
  left: 0;
  bottom: 0;
  border-top: solid 1rpx #f5f5f5;
  display: flex;
  justify-content: space-between;
  z-index: 999;
}
</style>

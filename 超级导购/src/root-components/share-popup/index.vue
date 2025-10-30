<template>
  <view>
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
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareUserCenter('appMessage', 'SHARE_FRIEND')">
            <view class="share-icon-bg bg-wechat op-flex-xy-center">
              <sl-icon name="fenxiang3" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">小程序分享</view>
          </div>
          <div
            class="op-flex-1 op-flex-y op-flex-items-center"
            @click="shareUserCenter('timeline', 'SHARE_FRIEND_CIRCLE')"
            v-if="timelineIsShow && !showDownload && !isOboni"
          >
            <view class="share-icon-bg bg-friends op-flex-xy-center">
              <sl-icon name="pengyouquan" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">分享到朋友圈</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareTimeline()" v-else-if="timelineIsShow && !isOboni">
            <view class="share-icon-bg bg-friends op-flex-xy-center">
              <sl-icon name="pengyouquan" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">分享到朋友圈</view>
          </div>
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="posterShare" v-if="showPoster">
            <view class="share-icon-bg bg-share op-flex-xy-center">
              <sl-icon name="shengchenghaibao" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">生成海报</view>
          </div>
        </div>
        <div class="cancel-btn" @click="shareShow = false">取消</div>
      </div>
    </u-popup>
    <SharePoster ref="poster" :shareData="shareData" :biType="biType" :limitBack="limitBack"></SharePoster>

    <!-- 案例模块朋友圈分享 -->
    <ShareTimelinePopup
      ref="shareTimelineRef"
      :shareData="shareData"
      :biType="biType"
      :limitBack="limitBack"
      @confirm="shareTimelineConfirm"
    ></ShareTimelinePopup>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import { handlePath, objectToQuery, handleShareCommonData, btnCollector } from '@/utils/tools'
import { SHARE_NO_DATA_IMG, OP_UC_MP_APPID, OP_OBOLI_MP_APPID, OP_OBONI_MP_APPID } from '@/utils/_var'
import { getCurrentPageParam } from '@/utils/uniapi'
import SharePoster from '../share-poster/index.vue'
import ShareTimelinePopup from './components/shareTimelinePopup.vue'

export default {
  components: { SharePoster, ShareTimelinePopup },
  props: {
    shareData: {
      type: Object,
      default: () => null
    },
    detailType: {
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
    timelineIsShow: {
      type: Boolean,
      default: false
    },
    posterIsCustom: {
      type: Boolean,
      default: false
    },
    showPoster: {
      type: Boolean,
      default: true
    },
    // 显示下载
    showDownload: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      shareShow: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userId() {
      return this?.userInfo?.id
    },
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
      const pageParam = getCurrentPageParam()
      return this.extraData?.isOboli === 'yes' || pageParam?.marketClassify === 'ouboli'
    },
    isOboni() {
      const pageParam = getCurrentPageParam()
      return this.extraData?.isOboni === 'yes' || pageParam?.marketClassify === 'ouboni'
    },
    positionType() {
      return this?.userInfo?.positionType
    },
    phone() {
      return this?.userInfo?.mobile
    }
  },
  methods: {
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-click`)
      }
    },
    show() {
      this.shareShow = true
    },
    posterShare() {
      if (this.posterIsCustom) {
        this.$emit('openPoster')
        this.shareShow = false
      } else {
        this.openPoster('POSTER')
      }
    },
    async openPoster(actionType) {
      this.shareShow = false
      this.$refs.poster.openPoster(actionType)
    },
    async behaviorCreate(actionType) {
      if (!this.shareData.caseId || !this.shareData.businessType || !actionType) {
        console.error('业务数据不完整')
        return
      }
      const params = {
        categoryId: '',
        businessId: this.shareData.caseId,
        businessName: this.shareData.title,
        businessType: this.shareData.businessType,
        actionType: actionType
      }
      try {
        this.$http('case/behaviorCreate', params, { hasToast: false })
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },
    // 分享到朋友圈
    shareTimeline() {
      this.shareShow = false
      this.$refs.shareTimelineRef && this.$refs.shareTimelineRef.show()
    },
    shareTimelineConfirm(type) {
      if (type === 'timeLine') {
        this.shareUserCenter('timeline', 'SHARE_FRIEND_CIRCLE')
      } else if (type === 'imageAndVerbalTrick') {
        this.$jumpTo('image-verbal-trick-share')
        console.log('imageAndVerbalTrick')
      }
    },
    shareUserCenter(type, actionType) {
      this.biCollectFn()
      const pageParam = getCurrentPageParam()
      // 欧铂丽分享
      const isOboli = this.extraData?.isOboli === 'yes' || pageParam?.marketClassify === 'ouboli'
      // 欧铂尼分享
      const isOboni = this.extraData?.isOboni === 'yes' || pageParam?.marketClassify === 'ouboni'
      const extraData = handleShareCommonData(this.extraData, false, {
        isOboli,
        isOboni
      })
      extraData.openType = type
      extraData.mtdsPositionType = this.positionType
      extraData.phone = this.phone
      if (pageParam?.vote) {
        extraData.vote = true
      }
      const shareConfig = {
        case: {
          path: 'pages/saleTool/pages-case/case/info/index',
          pathOboli: 'pages/ouboli/caseInfoPlugin/Index',
          pathOboni: 'pages-sale-tool/case/info/index'
        },
        customerFavorite: {
          path: 'pages/saleTool/pages-case/customer-favorite/index',
          pathOboli: 'pages/saleTool/pages-case/customer-favorite/index',
          pathOboni: 'pages-sale-tool/customer-favorite/index'
        },
        material: {
          path: 'pages-common/mcs-article-detail/index',
          pathOboli: 'pages-common/mcs-article-detail/index',
          pathOboni: 'pages-common/mcs-article-detail/index'
        },
        activity: {
          path: 'pages/promo/share',
          pathOboli: 'pages/promo/share',
          pathOboni: 'pages-promo/share'
        },
        'sale-tool-video': {
          path: '/pages/saleTool/pages-video/video/index',
          pathOboli: '/pages/ouboli/home/Index',
          pathOboni: '/pages-sale-tool/video/video/index'
        },
        'sale-tool-cupboard-ai-package': {
          path: '/pages/saleTool/pages-price-package/cupboard/index'
        },
        'sale-tool-package-custom': {
          path: '/pages/saleTool/pages-price-package/package-custom/detail/index'
        },
        oppein_preferred: {
          path: '/pages/saleTool/pages-material/good-things/detail',
          pathOboli: '/pages/ouboli/caseInfoPlugin/good-things/detail-ouboli',
          pathOboni: '/pages-sale-tool/good-things/detail'
        },
        product: {
          path: '/pages/saleTool/pages-material/good-things/detail',
          pathOboli: '/pages/ouboli/caseInfoPlugin/good-things/detail-ouboli',
          pathOboni: '/pages-sale-tool/good-things/detail'
        },
        new_product_draw: {
          path: '/pages/saleTool/pages-business/new-product-book/detail'
        },
        certificate_related: {
          path: '/pages-common/mcs-article-detail/index',
          pathOboli: 'pages-common/mcs-article-detail/index',
          pathOboni: 'pages-common/mcs-article-detail/index'
        },
        honorWall: {
          path: '/pages/saleTool/pages-business/honor-wall/detail',
          pathOboli: '/pages/saleTool/pages-business/honor-wall/detail',
          pathOboni: '/pages-discover/honor-wall/detail'
        },
        oboni_applet_product: {
          pathOboni: '/pages/product/product/detail/detail'
        },
        'house-case': {
          path: '/pages/saleTool/pages-case/house-case/details'
        },
        'plm-materials': {
          path: '/pages/saleTool/group-product-library/defaultDetails',
          pathOboli: '/pages/saleTool/group-product-library/defaultDetails',
          pathOboni: '/pages-sale-tool/group-product-library/defaultDetails'
        },
        'plm-technology': {
          path: '/pages/saleTool/group-product-library/defaultDetails',
          pathOboli: '/pages/saleTool/group-product-library/defaultDetails',
          pathOboni: '/pages-sale-tool/group-product-library/defaultDetails'
        },
        'plm-set': {
          path: '/pages/saleTool/group-product-library/setDetails',
          pathOboli: '/pages/saleTool/group-product-library/setDetails',
          pathOboni: '/pages-sale-tool/group-product-library/setDetails'
        },
        'plm-product': {
          path: '/pages/saleTool/group-product-library/productDetails',
          pathOboli: '/pages/saleTool/group-product-library/productDetails',
          pathOboni: '/pages-sale-tool/group-product-library/productDetails'
        },
        'ai-drawing': {
          path: '/pages/saleTool/pages-business/ai-drawing/detail'
        }
      }

      let shareData = (extraData?.shareType && shareConfig[extraData?.shareType]) || {}

      // 存在分享类型，匹配不到路径，统一跳转通用详情 mcs-article-detail
      if (extraData?.shareType && !shareConfig[extraData?.shareType]) {
        shareData = {
          path: 'pages-common/mcs-article-detail/index',
          pathOboli: 'pages-common/mcs-article-detail/index',
          pathOboni: 'pages-common/mcs-article-detail/index'
        }
      }
      let sharePath = shareData?.path || 'pages/discover/Find'
      let _appId = OP_UC_MP_APPID
      let shareName = '会员中心小程序'
      if (isOboli) {
        _appId = OP_OBOLI_MP_APPID
        sharePath = shareData?.pathOboli || 'pages/ouboli/home/Index'
        extraData.toApplication = 'ihome-mp'
        shareName = '欧铂丽门户小程序'
      }
      if (isOboni) {
        _appId = OP_OBONI_MP_APPID
        sharePath = shareData?.pathOboni || 'pages/main/home/index'
        extraData.toApplication = 'ouboni-mp'
        shareName = '欧铂尼甄选小程序'
      }
      if (extraData?.shareType === 'findpage') {
        // 发现页内的模块,暂时只有视频
        const findpageSharePathConfig = {
          // 装修小技巧
          'video-subject': {
            path: '/pages/discover/pages-video/subject/index',
            pathOboli: '/pages/ouboli/caseInfoPlugin/pages-video/subject/index',
            pathOboni: '/pages-discover/pages-video/subject/index'
          },
          // 视频详情
          'sale-tool-video': {
            path: '/pages/discover/pages-video/subject/index',
            pathOboli: '/pages/ouboli/home/Index',
            pathOboni: '/pages-sale-tool/video/video/index'
          }
        }
        sharePath = fingModule?.path || 'pages/discover/Find'
        const fingModule = findpageSharePathConfig[extraData.fromFindpageToModule] || {}
        if (isOboli) {
          sharePath = fingModule?.pathOboli || 'pages/ouboli/caseInfoPlugin/FindPage'
        }
        if (isOboni) {
          sharePath = fingModule?.pathOboni || 'pages/main/home/index'
        }
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 跳转应用： ${shareName}`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      if (['DESIGN_CASE', 'TEMPLATE_CASE', 'GUILEITUIJIAN_CASE'].includes(this.shareData.businessType)) {
        this.behaviorCreate(actionType)
      }
      if (['honorWall'].includes(this.shareData.shareType)) {
        this.$emit('custom-behavior')
      }

      uni.navigateToMiniProgram({
        appId: _appId,
        path: sharePath,
        extraData,
        envVersion: env.envVersion,
        success: () => {
          this.shareShow = false
          this.$emit('confirm')
        },
        fail: () => {},
        complete: () => {}
      })
    }
  }
}
</script>
<style lang="scss" scoped>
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
</style>

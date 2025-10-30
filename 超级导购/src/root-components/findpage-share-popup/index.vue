<template>
  <view>
    <view class="float-icon">
      <view @click="shareShow = true" v-if="showShareIcon">
        <sl-image-custom
          width="104rpx"
          mode="widthFix"
          :setBgColor="false"
          :src="handlePath(imageConfig.floatShare, 100)"
        ></sl-image-custom>
      </view>
      <view class="op-m-t-20" @click="handlePrice" v-if="showPriceIcon">
        <sl-image-custom
          width="104rpx"
          mode="widthFix"
          :setBgColor="false"
          :src="handlePath(imageConfig[priceIcon], 100)"
        ></sl-image-custom>
      </view>
    </view>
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
          <!-- <div class="op-flex-1 op-flex-y op-flex-items-center" @click="shareUserCenter('timeline')">
            <view class="share-icon-bg bg-friends op-flex-xy-center">
              <sl-icon name="pengyouquan" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">分享到朋友圈</view>
          </div> -->
          <div class="op-flex-1 op-flex-y op-flex-items-center" @click="posterShare">
            <view class="share-icon-bg bg-share op-flex-xy-center">
              <sl-icon name="shengchenghaibao" color="#FFF" size="26"></sl-icon>
            </view>
            <view class="share-text">生成海报</view>
          </div>
        </div>
        <div class="cancel-btn" @click="shareShow = false">取消</div>
      </div>
    </u-popup>
    <SharePoster ref="poster" :shareData="extraData"></SharePoster>
  </view>
</template>

<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import { handlePath, objectToQuery, handleShareCommonData } from '@/utils/tools'
import { SHARE_NO_DATA_IMG, OP_UC_MP_APPID, OP_OBOLI_MP_APPID, OP_OBONI_MP_APPID } from '@/utils/_var'
import { getCurrentPageParam } from '@/utils/uniapi'
import { findpageSharePathConfig, imageConfig } from '../static/findpage'

import SharePoster from './poster.vue'

const posterBg = `${env.ossUrl}/MTDS/sale-tool-frontend/images/my/calling-card/posterBackBg.png`

export default {
  components: { SharePoster },
  props: {
    shareData: {
      type: Object,
      default: () => {}
    },
    showPriceIcon: {
      type: Boolean,
      default: false
    },
    showShareIcon: {
      type: Boolean,
      default: true
    },
    priceIcon: {
      type: String,
      default: 'xianshijiage'
    }
  },
  data() {
    return {
      imageConfig,
      shareShow: false,
      posterBg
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
        image: handlePath(this.posterBg || SHARE_NO_DATA_IMG),
        title: this.shareData.title || '发现页分享',
        fromApplication: 'sale-tool',
        fromPage: 'findpage',
        mtdsUserId: this.userId
      }
    },
    isOboli() {
      return this.extraData?.isOboli
    },
    isOboni() {
      return this.extraData?.isOboni
    },
    positionType() {
      return this?.userInfo?.positionType
    },
    phone() {
      return this?.userInfo?.mobile
    }
  },
  methods: {
    handlePath,
    handlePrice() {
      this.$emit('price-handle')
    },
    posterShare() {
      this.openPoster('POSTER')
    },
    async openPoster(actionType) {
      this.shareShow = false
      this.$refs.poster.openPoster(actionType)
    },
    shareUserCenter(type) {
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
      const sharePathData = extraData?.fromFindpageToModule ? findpageSharePathConfig[extraData.fromFindpageToModule] : null
      console.log(' shareUserCenter sharePathData:', sharePathData)
      console.log(' shareUserCenter isOboli:', isOboli)

      let sharePath = sharePathData?.path || 'pages/discover/Find'
      let _appId = OP_UC_MP_APPID
      let shareName = '会员中心小程序'

      if (isOboli) {
        _appId = OP_OBOLI_MP_APPID
        sharePath = sharePathData?.pathOboli || 'pages/ouboli/caseInfoPlugin/FindPage'
        extraData.toApplication = 'ihome-mp'
        shareName = '欧铂丽门户小程序'
      }
      if (isOboni) {
        _appId = OP_OBONI_MP_APPID
        sharePath = sharePathData?.pathOboni || 'pages/main/find/index'
        extraData.toApplication = 'ouboni-mp'
        shareName = '欧铂尼甄选小程序'
      }
      const consoleStyle = 'color: #fff; background: #2d2d2d; padding:5px; border-radius: 4px;'
      console.info(`%c小程序分享 分享组件： src/root-components/findpage-share-popup`, consoleStyle)
      console.info(`%c小程序分享 跳转应用： ${shareName}`, consoleStyle)
      console.info(`%c小程序分享 sharePage： ${sharePath}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${objectToQuery(extraData)}`, consoleStyle)
      console.info(`%c小程序分享 extraData： ${JSON.stringify(extraData)}`, consoleStyle)

      uni.navigateToMiniProgram({
        appId: _appId,
        path: sharePath,
        extraData,
        envVersion: env.envVersion,
        success: () => {
          this.shareShow = false
        },
        fail: () => {},
        complete: () => {}
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.float-icon {
  position: fixed;
  bottom: 300rpx;
  right: 10rpx;
  z-index: 1000;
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
</style>

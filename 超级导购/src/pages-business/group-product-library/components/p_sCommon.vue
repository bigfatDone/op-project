<template>
  <view>
    <div class="op-relative image-wrapper">
      <swiper :autoplay="true" circular class="case-swiper">
        <swiper-item class="case-swiper-item" v-for="(item, index) in imageList" :key="index">
          <sl-image-custom
            v-if="isImage(item.Url)"
            :src="handlePath(item.Url, 800)"
            width="750rpx"
            height="562rpx"
            mode="aspectFill"
            :previewImages="casePreviewBannerList"
            :isPreview="true"
          ></sl-image-custom>
          <sl-video
            v-if="isVideo(item.Url)"
            :isShow="false"
            :isPreview="true"
            :src="handlePath(item.Url)"
            width="750rpx"
            height="562rpx"
            videoWidth="750rpx"
            videoHeight="562rpx"
            radius="8rpx"
            iconColor="#fff"
            :autoplay="false"
          ></sl-video>
        </swiper-item>
      </swiper>
      <view class="state" :style="{ background: getBgColor }">
        {{ getBgName }}
      </view>
      <view class="left-tag">
        <view class="tag-item live-tag" v-if="getTopic">{{ getTopic }}</view>
        <view class="tag-item is-big-home" v-if="caseDetail.IsBigHome">大家居</view>
      </view>
    </div>
    <view class="info-detail">
      <div class="title op-p-y-lg">
        <span>{{ productTitle }}</span>
        <span class="op-m-l-lg change-type" @click="toHistory" v-if="caseDetail.Updated">有变更></span>
      </div>
      <view class="content-main-tags">
        <view
          class="main-tag"
          v-for="(tag, index) in tagList"
          :key="index"
          :style="{ width: tag.parentTagCode === 'product-space' ? '100%' : '50%' }"
        >
          <u-image width="26rpx" height="26rpx" :src="getIconUrl(tag.parentTagCode)"></u-image>
          <view class="main-tag-label">{{ tag.parentTagValue }}</view>
          <view class="main-tag-value">{{ tag.tagValue || '-' }}</view>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import env from '@/utils/env'
import { handlePathV2, isArray, isImage, isVideo } from '@/utils/tools'
import { _getBgColor, _getBgName } from '../tool'
export default {
  components: {},
  props: {
    type: {
      type: String,
      default: 'product'
    },
    uCCodes: {
      type: String,
      default: ''
    },
    caseDetail: {
      type: Object,
      default: () => {}
    },
    // 列表页是否大家居进入
    isBigHome: {
      type: Boolean,
      default: false
    },
    // 是否为列表关联材料
    isRelated: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    getTopic() {
      if (!this.caseDetail) {
        return ''
      }
      const list = (this.caseDetail?.Topics || []).filter((e) => e && e !== '无') || []
      return list.length > 0 ? list[0] : ''
    },
    productName() {
      if (!this.caseDetail) {
        return ''
      }
      let name = this.caseDetail.ProductName
      // 产品材料、非大家居单渠道取销售渠道名称
      if (['product', 'finished'].includes(this.type) && !this.isBigHome && (!this.isRelated || this.uCCodes.split(',').length === 1)) {
        name = this.caseDetail.ProductChannelStatuses.length ? this.caseDetail.ProductChannelStatuses[0].ChannelSaleName : ''
      }
      return name
    },
    productTitle() {
      if (!this.caseDetail) {
        return ''
      }
      let title = ''
      if (['product', 'finished'].includes(this.type)) {
        title =
          (this.caseDetail.ProductCode || '') +
          (this.caseDetail.ProductCode && this.caseDetail.SecondFrontendCategoryName ? '/' : '') +
          (this.caseDetail.SecondFrontendCategoryName || '') +
          (this.caseDetail.ProductCode && this.productName ? '/' : '') +
          (this.productName || '')
      } else {
        title =
          (this.caseDetail.ProductCode || '') + (this.caseDetail.ProductCode && this.productName ? '/' : '') + (this.productName || '')
      }
      return title
    },
    getBgColor() {
      if (!this.caseDetail) {
        return ''
      }
      return _getBgColor(this.caseDetail, this.isBigHome, this.isRelated)
    },
    getBgName() {
      if (!this.caseDetail) {
        return ''
      }
      return _getBgName(this.caseDetail, this.isBigHome, this.isRelated)
    },
    imageList() {
      return this.caseDetail?.Pictures || []
    },
    casePreviewBannerList() {
      return this.imageList.map((item) => {
        return {
          url: this.handlePath(item.Url),
          type: 'IMAGE'
        }
      })
    },
    tagList() {
      let list = []
      if (this.type === 'set') {
        list = [
          { parentTagCode: 'year', parentTagValue: '年份', tagValue: '', tagKey: 'Year' },
          { parentTagCode: 'style', parentTagValue: '风格', tagValue: '', tagKey: 'Styles' }
        ]
      } else {
        list = [
          { parentTagCode: 'year', parentTagValue: '年份', tagValue: '', tagKey: 'Year' },
          { parentTagCode: 'style', parentTagValue: '风格', tagValue: '', tagKey: 'Styles' },
          { parentTagCode: 'product-name', parentTagValue: '名称', tagValue: '', tagKey: 'ProductName' },
          { parentTagCode: 'product-code', parentTagValue: '编码', tagValue: '', tagKey: 'ProductCode' },
          { parentTagCode: 'product-space', parentTagValue: '空间', tagValue: '', tagKey: 'Spaces' }
        ]
      }
      list.forEach((item) => {
        if (item.tagKey === 'ProductName' && ['product', 'finished'].includes(this.type)) {
          item.tagValue = this.productName
        } else {
          const tagValue = this.caseDetail[item.tagKey]
          tagValue && (item.tagValue = isArray(tagValue) ? tagValue.join(',') : tagValue)
        }
      })
      return list
    }
  },
  methods: {
    isImage,
    isVideo,
    getIconUrl(icon) {
      return `${env.ossUrl}/MTDS/sale-tool-frontend/images/scenarioization/${icon}.png`
    },
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    toHistory() {
      const params = {
        uCCodes: this.uCCodes,
        productCode: this.caseDetail.ProductCode
      }
      this.$jumpTo({
        name: 'group-product-announcement-history',
        params
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.case-swiper {
  background: #000;
  width: 100%;
  height: 562rpx;
  z-index: 1;
  .case-swiper-item {
    width: 100%;
    height: 100%;
    position: relative;
    display: flex;
    align-items: center;
  }
}
.info-detail {
  padding: 0rpx 30rpx;
}
.title {
  font-weight: 600;
  font-size: 42rpx;
  color: #333333;
  .change-type {
    width: 114rpx;
    height: 46rpx;
    line-height: 46rpx;
    text-align: center;
    background: #ff0000;
    border-radius: 6rpx;
    font-size: 24rpx;
    color: #ffffff;
    display: inline-block;
    vertical-align: middle;
  }
}
.content-main-tags {
  background: #fbfbfb;
  border-radius: 16rpx;
  padding: 24rpx 30rpx 8rpx;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  font-size: 26rpx;
  .main-tag {
    display: flex;
    align-items: center;
    width: 50%;
    box-sizing: border-box;
    margin-bottom: 16rpx;
    .main-tag-label {
      min-width: 60rpx;
      margin-left: 12rpx;
      color: #666;
    }
    .main-tag-value {
      margin-left: 20rpx;
      flex: 1;
    }
  }
}
.image-wrapper {
  position: relative;
  .left-tag {
    position: absolute;
    left: 15rpx;
    bottom: 0;
    .tag-item {
      width: 90rpx;
      height: 40rpx;
      border-radius: 6rpx;
      font-size: 22rpx;
      text-align: center;
      line-height: 40rpx;
    }
    .is-big-home {
      background: rgba(170, 112, 4, 0.4);
      color: #ffffff;
      margin-bottom: 15rpx;
    }
    .live-tag {
      background: rgba(0, 0, 0, 0.4);
      color: #ffffff;
      margin-bottom: 15rpx;
    }
  }
}
.state {
  position: absolute;
  left: 0;
  top: 0;
  width: 88rpx;
  height: 50rpx;
  text-align: center;
  line-height: 50rpx;
  background: #4ad7a6;
  border-radius: 8rpx 0 8rpx 0;
  font-size: 24rpx;
  color: #ffffff;
}
</style>

<template>
  <view class="op-page-bg">
    <u-swiper
      v-if="carouselImageList.length"
      :list="carouselImageList"
      height="562rpx"
      indicator
      indicatorMode="line"
      indicatorActiveColor="#4367ff"
      indicatorInactiveColor="#FFF"
      @click="bannerClick"
    ></u-swiper>
    <div class="title-panel op-m-b-lg" v-if="articleCatalogPath && articleCatalogPath.length">
      <view v-for="(item, index) in articleCatalogPath" :key="index" class="mcs-path">
        {{ item }}
      </view>
    </div>
    <div class="title-panel op-m-b-lg">
      <div class="article-price op-flex op-flex-xy-start" v-if="showPrice && productPrice">
        <span class="op-font-30 op-m-r-10">¥</span>
        <span class="op-font-48">{{ productPrice }}</span>
      </div>
      <div class="article-title op-p-t-10 op-flex op-flex-xy-center">
        <view class="op-flex-1" @longpress="$copyText(detail.title || detail.name, '标题')">{{ detail.title || detail.name }}</view>
        <view class="op-flex op-flex-y-center" v-if="copyRole">
          <u-button type="primary" shape="circle" size="small" @click="$copyText(detail.id)">复制ID</u-button>
        </view>
      </div>
      <view class="op-flex op-flex-between op-flex-y-center">
        <view class="article-behavior op-p-t-lg">
          <view class="article-behavior-item">
            <u-icon
              :label="`浏览 ${handleCount(detail.viewNum)}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              name="eye"
              color="#666"
              size="24rpx"
            ></u-icon>
          </view>
          <view class="article-behavior-item">
            <u-icon
              :label="`收藏 ${handleCount(detail.collectNum)}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              name="heart"
              color="#666"
              size="24rpx"
              :customStyle="{
                paddingTop: '1rpx'
              }"
            ></u-icon>
          </view>
        </view>
        <view v-if="attachmentList.length" class="op-flex op-flex-y-center file-download" @click="toDownload">
          <view class="op-m-r-10"><u-icon name="attach" color="#4367ff" size="18"></u-icon></view>
          附件下载
        </view>
      </view>
    </div>

    <view class="mcs-content">
      <view class="part">
        <view class="part-title">
          <span class="part-title-text">详情介绍</span>
        </view>
      </view>
      <view class="op-p-t-lg" v-if="loopImageList.length">
        <view v-for="(item, pindex) in loopImageList" :key="pindex">
          <sl-image-custom
            v-if="isImage(item.ossKey)"
            width="100%"
            mode="widthFix"
            :src="handlePath(item.ossKey, 1024)"
            :isPreview="true"
            :previewImages="imageAllList"
            :watermark="true"
            :watermarkImage="mpCodeUrl"
          ></sl-image-custom>
          <sl-video
            v-if="isVideo(item.ossKey)"
            :isShow="true"
            :src="handlePath(item.ossKey)"
            videoWidth="100%"
            videoHeight="380rpx"
            iconColor="#fff"
            isPreview
          ></sl-video>
        </view>

        <div style="height: 50rpx"></div>
        <u-safe-bottom></u-safe-bottom>
      </view>
      <view class="op-p-t-lg" v-if="!loopImageList.length && carouselImageList.length">
        <view v-for="(item, pindex) in carouselImageList" :key="pindex">
          <sl-image-custom
            v-if="isImage(item)"
            width="100%"
            mode="widthFix"
            :src="item"
            :isPreview="true"
            :previewImages="imageAllList"
            :watermark="true"
            :watermarkImage="mpCodeUrl"
          ></sl-image-custom>
          <sl-video
            v-if="isVideo(item)"
            :isShow="true"
            :src="item"
            videoWidth="100%"
            videoHeight="380rpx"
            iconColor="#fff"
            isPreview
          ></sl-video>
        </view>

        <div style="height: 50rpx"></div>
        <u-safe-bottom></u-safe-bottom>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, isImage, isVideo, judgeRole, handleCount } from '@/utils/tools'
export default {
  props: {
    isPro: {
      type: Boolean,
      default: false
    },
    isOuBoNi: {
      type: Boolean,
      default: false
    },
    showPrice: {
      type: Boolean,
      default: false
    },
    detail: {
      type: Object,
      default: () => ({})
    },
    content: {
      type: Object,
      default: () => ({})
    },
    mpCodeUrl: {
      type: String,
      default: ''
    },
    articleCatalogPath: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    copyRole() {
      return judgeRole('SALE-TOOL-GROUP-COPY')
    },
    carouselImageList() {
      const carouselImageList = []
      this.detail?.url && carouselImageList.push(this.handlePath(this.detail?.url, 1024))
      return carouselImageList
    },
    loopImageList() {
      return (this.content?.loopImageList || []).filter((item) => !!item.ossKey)
    },
    imageAllList() {
      const allFileList = [{ ossKey: this.detail?.url }, ...(this.content?.loopImageList || [])]
      return allFileList.reduce((prev, next) => {
        if (next?.ossKey) {
          prev.push(next.ossKey)
        }
        return prev
      }, [])
    },
    // 附件
    attachmentList() {
      return this.detail?.raw?.attachmentList || []
    },
    productPrice() {
      const rawContent = this.detail?.raw?.content ? JSON.parse(this.detail?.raw?.content) : {}
      return rawContent?.productPrice || ''
    }
  },
  mounted() {
    this.$emit('getImageVideoList', this.imageAllList)
  },
  methods: {
    isImage,
    isVideo,
    handleCount,
    handlePath(src, process) {
      return handlePath(src, process, this.isPro)
    },
    toDownload() {
      this.$jumpTo({
        name: 'mcs-attach-download',
        params: {
          categoryId: this.detail?.categoryId,
          articleId: this.detail?.id
        }
      })
    },
    // 点击图片进行预览
    async bannerClick(index) {
      const path = this.carouselImageList[index]
      if (!path) {
        console.error('path不存在')
        return
      }
      // 传入当前图片路径，首张显示
      uni.previewImage({
        current: path,
        urls: this.carouselImageList
      })
    }
  }
}
</script>
<style scoped lang="scss">
.mcs-content {
  // 长图模式下 无缝连接
  padding: 24rpx 0;
  border-radius: 12rpx;
  background: #fff;
}
.mcs-path {
  color: #ff9800;
  font-size: 24rpx;
  margin-bottom: 6rpx;
}
.file-download {
  height: 80rpx;
  color: #4367ff;
  font-size: 24rpx;
}
.title-panel {
  padding: 24rpx;
  background-color: #fff;
  margin-top: 24rpx;
  .article-price {
    color: #ec2323;
    font-weight: 500;
    font-family: PingFangSC-Regular;
    line-height: 67rpx;
  }
  .article-title {
    font-weight: 600;
    font-size: 36rpx;
    color: #333333;
  }
  .article-behavior {
    display: flex;
    font-weight: 400;
    color: #333333;
    &-item {
      min-width: 150rpx;
      margin-right: 10rpx;
      /deep/ .u-icon {
        margin-right: 8rpx;
      }
    }
  }
}

.part {
  .part-title {
    text-align: center;
    position: relative;
    .part-title-text {
      font-size: 36rpx;
      position: relative;
      z-index: 2;
      &::after {
        content: '';
        background-color: #ffe3be;
        width: 100%;
        height: 12rpx;
        position: absolute;
        bottom: 8rpx;
        left: 0;
        right: 0;
        z-index: -1;
      }
    }
  }
}
</style>

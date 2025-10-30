<template>
  <view class="op-page-bg">
    <view>
      <u-swiper
        v-if="carouselImageList.length"
        :list="carouselImageList"
        height="562rpx"
        indicator
        indicatorMode="line"
        indicatorActiveColor="#4367ff"
        indicatorInactiveColor="#FFF"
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
      </div>
      <div class="op-bg-fff" v-if="htmlContent">
        <HtmlJsonParse :content="htmlContent"></HtmlJsonParse>
      </div>
      <view class="mcs-content" v-if="moduleList.length">
        <div class="module-list">
          <div class="module-item" v-for="(moduleItem, mindex) in moduleList" :key="mindex">
            <div class="module-name" v-if="trimHandle(moduleItem.name)">
              <u-divider :text="moduleItem.name" textSize="16" textColor="#333" lineColor="#888"></u-divider>
            </div>
            <div class="module-desc op-p-lg" v-if="trimHandle(moduleItem.desc)">{{ moduleItem.desc }}</div>
            <view v-for="(item, pindex) in moduleItem.imageList" :key="pindex" class="op-m-b-lg">
              <sl-image-custom
                v-if="isImage(item.ossKey)"
                width="100%"
                mode="widthFix"
                radius="8rpx"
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
                radius="8rpx"
                iconColor="#fff"
                isPreview
              ></sl-video>
            </view>
          </div>
        </div>
      </view>

      <div style="height: 50rpx"></div>
      <u-safe-bottom></u-safe-bottom>
    </view>
  </view>
</template>
<script>
import { handlePath, isImage, isVideo, judgeRole, handleCount } from '@/utils/tools'
import { handleJsonContent, extractRichtextVideoUrls } from '@/root-components/static/template-parser-utils'

import HtmlJsonParse from '@/root-components/html-json-parse'
export default {
  components: { HtmlJsonParse },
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
  data() {
    return {
      imageAllList: [],
      videoAllList: []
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
    moduleList() {
      return this.content?.moduleList || []
    },
    productPrice() {
      const rawContent = this.detail?.raw?.content ? JSON.parse(this.detail?.raw?.content) : {}
      return rawContent?.productPrice || ''
    },
    // 富文本内容
    htmlContent() {
      const _richtextContent1 = this.content?.richtextContent
      const _richtextContent2 = this.detail?.raw?.linkInfo?.h5content
      const text = _richtextContent1 || _richtextContent2 || ''
      return handleJsonContent(text)
    }
  },
  mounted() {
    this.handleImageVideoList()
  },
  methods: {
    isImage,
    isVideo,
    handleCount,
    trimHandle(str) {
      return (str || '').trim()
    },
    handlePath(src, process) {
      return handlePath(src, process, this.isPro)
    },
    // 获取模板内图片、视频传递给父组件 用于下载页面使用
    handleImageVideoList() {
      this.moduleList.forEach((item1) => {
        const _imageList = item1?.imageList || []
        _imageList.forEach((item2) => {
          if (isImage(item2.ossKey)) {
            this.imageAllList.push(this.handlePath(item2.ossKey, 1024))
          } else if (isVideo(item2.ossKey)) {
            this.videoAllList.push(item2.ossKey)
          }
        })
      })
      const videoList = extractRichtextVideoUrls(this.htmlContent)
      this.$emit('getImageVideoList', [...this.imageAllList, ...this.videoAllList, ...videoList])
    }
  }
}
</script>
<style scoped lang="scss">
.mcs-content {
  padding: 24rpx;
  border-radius: 12rpx;
  background: #fff;
}
.mcs-path {
  color: #ff9800;
  font-size: 24rpx;
  margin-bottom: 6rpx;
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

.module-name {
  width: 523rpx;
  margin: 0 auto;
  padding-top: 12rpx;
}
.module-desc {
  color: #333;
  font-size: 26rpx;
  line-height: 26rpx;
  font-weight: 400;
}
</style>

<template>
  <view class="op-page-bg">
    <view>
      <u-swiper
        v-if="loopImageList.length > 0"
        :list="loopImageList"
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
          <view class="op-flex-1" @longpress="$copyText(specItem ? specItem.commodityName : detail.title || detail.name, '标题')">
            {{ specItem ? specItem.commodityName : detail.title || detail.name }}
          </view>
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
        <div class="op-p-t-lg op-flex-xy-center op-flex-wrap op-flex-between" v-if="titleParamList.length > 0">
          <view class="article-attribute" v-for="(item, tindex) in titleParamList" :key="tindex">{{ item[2] }}：{{ item[0] }}</view>
          <!-- 用来占位的 -->
          <view class="article-attribute hide" v-for="otherItem in 2 - (titleParamList.length % 2)" :key="otherItem"></view>
        </div>
      </div>
      <div class="op-flex-xy-center op-flex-between mcs-multi" v-if="specificationList.length">
        <view class="des">规格</view>
        <view class="name op-ellipsis">{{ specItem ? specItem.commodityName : '' }}</view>
        <view class="type-switch" @click="switchType">规格切换 ></view>
      </div>
      <view class="mcs-content">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">详情介绍</span>
          </view>
        </view>
        <McsTabs v-model="tabCurrent" :list="tabList"></McsTabs>
        <div v-if="tabCurrent === 'image'">
          <div class="op-bg-fff op-p-lg" v-if="htmlContent">
            <HtmlJsonParse :content="htmlContent"></HtmlJsonParse>
          </div>
          <div class="module-list" v-if="moduleList.length">
            <div class="module-item" v-for="(moduleItem, mindex) in moduleList" :key="mindex">
              <div class="module-name op-p-y-10" v-if="moduleItem.name">{{ moduleItem.name }}</div>
              <div class="module-desc op-p-y-10" v-if="moduleItem.desc">{{ moduleItem.desc }}</div>
              <view v-for="(item, pindex) in moduleItem.imageList" :key="pindex" class="op-m-b-lg">
                <sl-image-custom
                  width="100%"
                  mode="widthFix"
                  radius="8rpx"
                  :src="handlePath(item.ossKey, 1024)"
                  :isPreview="true"
                  :previewImages="imageAllList"
                  :watermark="true"
                  :watermarkImage="mpCodeUrl"
                ></sl-image-custom>
              </view>
            </div>
          </div>
          <div class="module-list" v-if="!moduleList.length && loopImageList.length && !htmlContent">
            <div class="module-item">
              <view v-for="(item, pindex) in loopImageList" :key="pindex">
                <sl-image-custom
                  v-if="isImage(item)"
                  width="100%"
                  mode="widthFix"
                  :src="item"
                  :isPreview="true"
                  :previewImages="loopImageList"
                  :watermark="true"
                  :watermarkImage="mpCodeUrl"
                ></sl-image-custom>
                <sl-video
                  v-if="isVideo(item)"
                  :isShow="true"
                  :src="item"
                  videoWidth="100%"
                  videoHeight="380rpx"
                  radius="8rpx"
                  iconColor="#fff"
                  isPreview
                ></sl-video>
              </view>
            </div>
          </div>

          <view v-if="!htmlContent && !moduleList.length && !loopImageList.length" class="op-p-y-70">
            <u-empty mode="data" text="暂无图文描述" icon="https://mtdsosscdn.oppein.com/empty/review.png"></u-empty>
          </view>
        </div>
        <div v-else-if="tabCurrent === 'video'">
          <div class="op-bg-fff op-m-b-lg" v-for="(item, mindex) in productVideoList" :key="mindex">
            <sl-video
              v-if="isVideo(item.ossKey)"
              :isShow="true"
              :src="handlePath(item.ossKey)"
              width="700rpx"
              height="600rpx"
              videoWidth="700rpx"
              videoHeight="600rpx"
              radius="8rpx"
              iconColor="#fff"
              :autoplay="false"
            ></sl-video>
          </div>
        </div>
        <div class="op-bg-fff" v-else-if="tabCurrent === 'param'">
          <div class="specifications-content" v-for="(item, dindex) in detailParamList" :key="dindex">
            <div class="specifications-label">{{ item[2] }}</div>

            <div class="specifications-label specifications-name" @longpress="onLongpress(item[0], item[2])">
              {{ item[0] }}
            </div>
          </div>
        </div>
      </view>

      <div style="height: 50rpx"></div>
      <u-safe-bottom></u-safe-bottom>
    </view>
    <u-popup :show="showMulti" @close="showMulti = false" :round="10" :closeable="true" :closeOnClickOverlay="false">
      <McsMultiPopup
        :specificationList="specificationList"
        :showPrice="showPrice"
        v-if="specificationList.length"
        @selectItem="selectItem"
      ></McsMultiPopup>
    </u-popup>
  </view>
</template>
<script>
import { handlePath, isImage, isVideo, judgeRole, handleCount } from '@/utils/tools'
import { copyText } from '@/utils/uniapi'
import { handleJsonContent, extractRichtextVideoUrls } from '@/root-components/static/template-parser-utils'
import McsTabs from '@/root-components/mcs-tabs'
import HtmlJsonParse from '@/root-components/html-json-parse'
import McsMultiPopup from '@/root-components/mcs-multi-popup'

const paramList = [
  // ['字段code', '字段中文', '是否显示在标题下'],
  ['productCode', '商品编码', true],
  ['productPrice', '产品价格'],
  ['unit', '单位'],
  ['productModel', '产品型号'],
  ['spec', '规格', true],
  ['productPriceDesc', '价格说明', true],
  ['catalog1', '一级目录'],
  ['catalog2', '二级目录'],
  ['catalog3', '三级目录'],
  ['catalog4', '四级目录'],
  ['catalog5', '五级目录'],
  ['catalog6', '六级目录'],
  ['brand', '供货品牌'],
  ['category', '供货品类']
]

export default {
  components: { McsTabs, HtmlJsonParse, McsMultiPopup },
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
    specificationList: {
      type: Array,
      default: () => []
    },
    articleCatalogPath: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      tabCurrent: 'image',
      imageAllList: [],
      videoAllList: [],
      showMulti: false,
      specItem: null,
      commodityDetail: null
    }
  },
  computed: {
    tabList() {
      const image = { name: '图文描述', type: 'image' }
      const param = { name: '规格参数', type: 'param' }
      const video = { name: '产品视频', type: 'video' }
      if (this.productVideoList.length > 0) {
        return [image, video, param]
      }
      return [image, param]
    },
    productVideoList() {
      return this.detail?.detailContent?.productVideoList || []
    },
    copyRole() {
      return judgeRole('SALE-TOOL-GROUP-COPY')
    },
    loopImageList() {
      const _loopImageList = (this.content?.loopImageList || []).reduce((prev, next) => {
        next.ossKey && prev.push(this.handlePath(next.ossKey, 1024))
        return prev
      }, [])
      // 轮播图存在返回轮播图
      if (_loopImageList.length) {
        return _loopImageList
      }
      // 轮播图不存在返回封面
      const coverImg = this.detail?.url ? this.handlePath(this.detail.url, 1024) : ''
      return coverImg ? [coverImg] : []
    },
    // 附件
    attachmentList() {
      return this.detail?.raw?.attachmentList || []
    },
    moduleList() {
      return (this.commodityDetail && this.commodityDetail?.moduleList ? this.commodityDetail?.moduleList : this.content?.moduleList) || []
    },
    // 标题下显示的属性
    titleParamList() {
      return paramList
        .filter((x) => !!x[2] && this.content[x[0]] !== undefined && this.content[x[0]] !== '')
        .map((x) => [this.content[x[0]], ...x])
    },
    // 规格参数中显示的属性
    detailParamList() {
      if (this.specItem) {
        return this.getSpeAttributes(this.specItem.attributes)
      }
      return paramList
        .filter((x) => !x[2] && this.content[x[0]] !== undefined && this.content[x[0]] !== '')
        .map((x) => [this.content[x[0]], ...x])
    },
    productPrice() {
      if (this.specItem) {
        return this.specItem?.standardPrice || ''
      }
      const rawContent = this.detail?.raw?.content ? JSON.parse(this.detail?.raw?.content) : {}
      return rawContent?.productPrice || ''
    },
    // 富文本内容
    htmlContent() {
      const _richtextContent1 = this.commodityDetail?.richtextContent
      const _richtextContent2 = this.content?.richtextContent
      const _richtextContent3 = this.detail?.raw?.linkInfo?.h5content
      const text = _richtextContent1 || _richtextContent2 || _richtextContent3 || ''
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
    handlePath(src, process) {
      return handlePath(src, process, this.isPro)
    },
    // 复制功能
    onLongpress(data, tips) {
      if (data) {
        copyText(data.toString(), tips)
      }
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
    // 获取模板内图片、视频传递给父组件 用于下载页面使用
    handleImageVideoList() {
      this.imageAllList = []
      this.videoAllList = []
      this.loopImageList.forEach((item) => {
        if (isImage(item)) {
          this.imageAllList.push(this.handlePath(item, 1024))
        } else if (isVideo(item)) {
          this.videoAllList.push(item)
        }
      })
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
      this.$emit('getImageVideoList', [...this.imageAllList, ...this.videoAllList, ...this.productVideoList, ...videoList])
    },
    switchType() {
      this.showMulti = true
    },
    getSpeAttributes(list) {
      const attributesList = []
      list.forEach((item) => {
        const arr = [[item?.attributeDisplayValues[0]], [item?.attributeCode], [item?.attributeName]]
        attributesList.push(arr)
      })
      return attributesList
    },
    async selectItem(item) {
      if (!item) {
        return
      }
      this.specItem = item
      // 获取规格参数
      const { data } = await this.$http('material/getCommodityDetail', { id: item.id })
      this.commodityDetail = JSON.parse(data)
      this.handleImageVideoList()
    },
    // 点击图片进行预览
    async bannerClick(index) {
      const path = this.loopImageList[index]
      if (!path) {
        console.error('path不存在')
        return
      }
      uni.previewImage({
        current: path,
        urls: this.loopImageList
      })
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
  .article-attribute {
    width: 50%;
    font-size: 24rpx;
    line-height: 40rpx;
    font-weight: 400;
    color: #666666;
  }
}
.mcs-multi {
  font-size: 26rpx;
  line-height: 40rpx;
  font-weight: 400;
  color: #666666;
  padding: 24rpx;
  background: #fff;
  margin: 0 10rpx 24rpx;
  border-radius: 10rpx;
  .des {
    font-size: 28rpx;
    margin-right: 10rpx;
  }
  .name {
    color: #ff9800;
    flex: 1;
    width: 100%;
  }
  .type-switch {
    color: #ff9800;
    margin-left: 10rpx;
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

.module-name {
  color: #4367ff;
  font-size: 30rpx;
  font-weight: 400;
  line-height: 32rpx;
  margin-bottom: 2rpx;
  text-align: center;
}
.module-desc {
  color: #333;
  font-size: 26rpx;
  line-height: 26rpx;
  font-weight: 400;
}

.specifications-content {
  display: flex;
  &:first-child {
    border-top: 1rpx solid #eaeaea;
  }
  .specifications-label {
    width: 290rpx;
    font-size: 28rpx;
    color: #333333;
    text-align: left;
    padding-left: 24rpx;
    border: 1rpx solid #eaeaea;
    border-top: 0;
    line-height: 80rpx;
    width: 228rpx;
  }
  .specifications-name {
    flex: 1;
    color: #5f719c;
    border-left: none;
  }
}
</style>

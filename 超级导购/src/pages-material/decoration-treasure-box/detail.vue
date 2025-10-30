<template>
  <view>
    <sl-navbar v-if="showNavbar" :showSearchBtn="false" :title="articleInfo.name"></sl-navbar>
    <view v-if="content && content.loopImageList && content.loopImageList.length">
      <view v-for="(item, index) in content.loopImageList" :key="index">
        <sl-image-custom
          v-if="isImage(item.ossKey)"
          width="100%"
          mode="widthFix"
          isPreview
          :watermark="true"
          :src="handlePathV2(item.ossKey)"
        ></sl-image-custom>
        <video v-if="isVideo(item.ossKey)" :src="handlePathV2(item.ossKey)" style="width: 100%; height: 560rpx"></video>
      </view>
    </view>
    <!-- 底部分享区 -->
    <view class="safe-padding-bottom" style="height: 120rpx"></view>
    <ShareFooter
      :biType="options.biType"
      v-if="articleInfo && articleExist"
      :categoryId="categoryId"
      :businessId="articleId"
      :businessName="articleInfo.name"
      :businessType="articleInfo.businessType"
      v-model="behaviorStatus"
      :shareData="shareData"
      :list="shareFooterList"
      @change="onChange"
      :detail="articleInfo"
      :timelineIsShow="true"
      detailType="case"
      :showDownload="isContainVideo"
      @download="toDownload"
    ></ShareFooter>
  </view>
</template>

<script>
import { isImage, isVideo, handlePathV2 } from '@/utils/tools'
import ShareFooter from '@/root-components/share-footer'
export default {
  components: { ShareFooter },
  props: {
    showNavbar: {
      type: Boolean,
      default: true
    },
    categoryId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      content: null,
      articleId: '',
      businessType: '',
      marketClassify: '',
      actionType: 'no',
      articleExist: false,
      articleInfo: null,
      isContainVideo: false, // 是否包含视频，包含适配则支持下载
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      },
      shareFooterList: ['COLLECT', 'PRAISE']
    }
  },
  computed: {
    // 分享带的参数
    shareData() {
      return {
        articleId: this.articleId,
        categoryId: this.categoryId,
        title: this.articleInfo?.name,
        image: this.handlePathV2(this.articleInfo?.url),
        shareType: 'material',
        businessType: this.articleInfo?.businessType,
        actionType: this.actionType
      }
    },
    imageVideoList() {
      return (
        (this.content &&
          this.content?.loopImageList.length &&
          this.content?.loopImageList.map((item) => {
            return this.handlePathV2(item.ossKey)
          })) ||
        []
      )
    },
    videoList() {
      return (
        (this.content &&
          this.content?.loopImageList.length &&
          this.content?.loopImageList
            .filter((x) => {
              return this.isVideo(x.ossKey)
            })
            .map((y) => {
              this.isContainVideo = true
              return this.handlePathV2(y.ossKey)
            })) ||
        []
      )
    }
  },
  methods: {
    isImage,
    isVideo,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    init(articleId) {
      this.articleId = articleId
      this.getArticleDetail()
    },
    async getArticleDetail() {
      try {
        const { status, data, message } = await this.$http('material/materialArticleDetail', {
          articleId: this.articleId,
          categoryId: this.categoryId
        })
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }
        if (this.showNavbar) {
          uni.setNavigationBarTitle({
            title: data.name
          })
        }

        this.articleInfo = data
        this.articleExist = !!data?.exist
        this.content = data.content ? JSON.parse(data.content) : null
        this.behaviorStatus.COLLECT = !!this.articleInfo.hasCollected
        this.behaviorStatus.PRAISE = !!this.articleInfo.hasPraised
      } catch (error) {
        throw new Error(error)
      }
    },
    // 跳转到图片下载
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          businessType: this.businessType,
          marketClassify: this.marketClassify || ''
        }
      })
    },
    // 底部菜单分享回调
    onShare() {
      this.handleAllImageVideo()
    },
    // 处理所有图片、视频
    handleAllImageVideo() {
      // 只取视频
      this.$storage.setItem('downloadIV', [...new Set(this.videoList)])
    },
    onChange({ type, value }) {
      if (type === 'COLLECT') {
        if (value) {
          this.articleInfo.collectNum += 1
          uni.$emit('updateCollectNum', {
            id: this.articleId,
            num: 1
          })
        } else {
          this.articleInfo.collectNum -= 1
          uni.$emit('updateCollectNum', {
            id: this.articleId,
            num: -1
          })
        }
      }
    }
  },
  async onLoad(query) {
    this.articleId = query?.articleId
    this.categoryId = query?.categoryId
    this.businessType = query?.businessType
    await this.getArticleDetail()
    if (this.showNavbar) {
      uni.setNavigationBarTitle({ title: this.articleInfo.name })
    }
  }
}
</script>

<style></style>

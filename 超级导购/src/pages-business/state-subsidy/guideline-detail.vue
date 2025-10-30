<template>
  <view class="guideline-detail">
    <view v-if="attachmentList.length" class="file-download" @click="toDownload">附件下载</view>
    <view v-if="loopImageList.length">
      <view v-for="(item, pindex) in loopImageList" :key="pindex" class="op-p-b-lg">
        <sl-image-custom
          v-if="isImage(item.ossKey)"
          width="100%"
          mode="widthFix"
          :src="handlePath(item.ossKey, 1024)"
          :isPreview="true"
          :previewImages="imageAllList"
          :watermark="true"
          :watermarkImage="mpCodeUrl"
          radius="6rpx"
        ></sl-image-custom>
        <sl-video
          v-if="isVideo(item.ossKey)"
          :isShow="true"
          :src="handlePath(item.ossKey)"
          videoWidth="100%"
          videoHeight="380rpx"
          iconColor="#fff"
          isPreview
          radius="6rpx"
        ></sl-video>
      </view>
    </view>
    <u-empty v-if="!loading && !detail" mode="list" text="暂无详情数据" :icon="emptyImg"></u-empty>
  </view>
</template>
<script>
import { handlePath, isImage, isVideo } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'
import { EMPTY_LIST_IMG } from '@/utils/_var'

export default {
  data() {
    return {
      emptyImg: EMPTY_LIST_IMG,
      pageQuery: {},
      // 是否正在加载数据
      loading: true,
      // 素材详情
      detail: null
    }
  },
  computed: {
    // 放在素材接口中的案例格式的数据
    detailContent() {
      return this.detail?.detailContent || {}
    },
    loopImageList() {
      return (this.detailContent?.loopImageList || []).filter((item) => !!item.ossKey)
    },
    // 附件
    attachmentList() {
      return this.detail?.attachmentList || []
    }
  },
  methods: {
    handlePath,
    isImage,
    isVideo,
    async getInfo() {
      this.loading = true
      if (!this.pageQuery?.articleId) {
        this.loading = false
        return
      }
      const { status, data, message } = await this.$http(
        'business/selectArticleInfo',
        {
          id: this.pageQuery.articleId
        },
        { loading: '数据加载中...' }
      )
      this.loading = false

      if (!status) {
        return this.$Toast(message)
      }
      data.detailContent = JSON.parse(data?.content || '{}')

      this.detail = data || {}
      this.detail?.title && setPageTitle(this.detail.title)
    },
    toDownload() {
      this.$jumpTo({
        name: 'mcs-attach-download',
        params: {
          articleId: this.detail?.id,
          businessType: 'mcs'
        }
      })
    }
  },
  onLoad(query) {
    this.pageQuery = query
    this.getInfo()
  }
}
</script>
<style lang="scss" scoped>
.guideline-detail {
  padding: 24rpx;
  .file-download {
    position: fixed;
    top: 16rpx;
    right: 0;
    z-index: 10;
    padding: 12rpx 20rpx;
    color: #fff;
    font-size: 24rpx;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 100rpx 0 0 100rpx;
  }
}
</style>

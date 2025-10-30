<template>
  <view>
    <view v-if="content" :key="index">
      <view v-for="(file, fileIndex) in content.loopImageList" :key="fileIndex">
        <view class="op-flex op-flex-x-center" v-if="isVideo(file)">
          <video class="video" :src="handleFile(file)" objectFit="contain" :style="videoStyle" @loadedmetadata="videoLoad"></video>
        </view>
        <view class="op-flex op-flex-x-center" v-else @click="previewImg(file)">
          <image mode="widthFix" :src="handleFile(file)" style="width: 100%"></image>
        </view>
      </view>
    </view>
    <template v-if="!content">
      <u-empty mode="list" text="抱歉，暂无相关数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </template>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
export default {
  data() {
    return {
      read: false,
      DEFAULT_NO_DATA_IMAGE,
      articleId: '',
      articleInfo: null,
      content: null,
      templateData: null,
      previewList: []
    }
  },
  computed: {
    videoStyle() {
      return this.videoHeight ? `height:${this.videoHeight}px` : ''
    }
  },
  methods: {
    handleFile(file) {
      if (!file.ossKey) {
        return ''
      }
      return handlePath(file.ossKey, 1024)
    },
    isVideo(file) {
      const suffix = file.ossKey.split('.')[1]
      return ['mp4', 'avi'].includes(suffix)
    },
    videoLoad(event) {
      wx.getSystemInfo({
        success: (res) => {
          this.videoHeight = (res.windowWidth - event.currentTarget.offsetLeft * 2) / (event.detail.width / event.detail.height)
        }
      })
    },
    previewImg(file) {
      uni.showActionSheet({
        itemList: ['查看图片', '保存图片'],
        success: (res) => {
          if (res?.tapIndex === 0) {
            uni.previewImage({
              urls: [this.handleFile(file)]
            })
          } else if (res?.tapIndex === 1) {
            uni.authorize({
              scope: 'scope.writePhotosAlbum',
              success: (authorizeRes) => {
                uni.showLoading()
                uni.downloadFile({
                  url: this.handleFile(file),
                  success: (downloadRes) => {
                    if (downloadRes.statusCode === 200) {
                      uni.saveImageToPhotosAlbum({
                        filePath: downloadRes.tempFilePath,
                        success: () => {
                          this.$Toast('已保存至相册')
                        }
                      })
                    }
                  },
                  fail: () => {
                    uni.hideLoading()
                    this.$Toast('图片下载失败')
                  }
                })
              }
            })
          }
        }
      })
    },
    async getArticleInfo() {
      try {
        const { status, data, message } = await this.$http('business/selectArticleInfo', {
          id: this.articleId
        })
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }
        this.articleInfo = data
        this.content = data.content ? JSON.parse(data.content) : null
      } catch (error) {
        throw new Error(error)
      }
    },

    async getMcsDetail() {
      if (!this.catalogId) {
        return
      }
      const { status, data } = await this.$http('business/selectArticlePage', {
        searchType: 'mtds_superguide',
        catalogId: this.catalogId
      })
      if (!status) {
        return
      }
      this.dataArr = data.records.map((item) => JSON.parse(item.content))
    }
  },
  onLoad(query) {
    this.articleId = query?.articleId
    this.getArticleInfo()

    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.video {
  width: 100%;
}
</style>

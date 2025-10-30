<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE, IMAGE_SUFFIX, VIDEO_SUFFIX } from '@/utils/_var'
import { LOCAL_INTRODUCE_DATA_EVENT } from '@/pages-super-broker/workbenches/localIntroduce/_var'

export default {
  name: 'LocalIntroduceDetail',
  data() {
    return {
      detail: null,
      id: null,
      videoHeight: 200
    }
  },
  computed: {
    coverUrl() {
      return this.detail && this.detail.coverAttachmentList && this.detail.coverAttachmentList.length
        ? handlePath(this.detail.coverAttachmentList[0].ossKey)
        : DEFAULT_NO_DATA_IMAGE
    }
  },
  mounted() {
    this.fetchData()
  },
  onLoad(query) {
    this.id = query.id
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on(LOCAL_INTRODUCE_DATA_EVENT, (e) => {
      this.detail = e
    })
  },
  methods: {
    handlePath,
    async fetchData() {
      if (!this.id) {
        return
      }
      const { status, data } = await this.$http('broker/brokerMarketIntroInfo', { id: this.id })
      if (status) {
        this.detail = data
      }
    },
    isImage(media) {
      const _suffix = media.suffix || media.ossKey.split('.').pop() || ''
      return IMAGE_SUFFIX.includes(_suffix.toUpperCase())
    },
    isVideo(media) {
      const _suffix = media.suffix || media.ossKey.split('.').pop() || ''
      return VIDEO_SUFFIX.includes(_suffix.toUpperCase())
    },
    calcVideoHeight(e) {
      // 获取屏幕宽度
      const screenWidth = uni.getSystemInfoSync().windowWidth
      const videoWidth = e.detail.width
      const videoHeight = e.detail.height
      this.videoHeight = (videoHeight / videoWidth) * screenWidth
    }
  }
}
</script>

<template>
  <view class="detail-container" v-if="detail">
    <image style="width: 100%" mode="widthFix" :src="coverUrl"></image>
    <view class="title">{{ detail.title }}</view>
    <view class="content">
      <view class="sub-title">简介</view>
      <view class="content-text">{{ detail.content }}</view>
    </view>
    <view class="content-media" v-for="(media, i) in detail.articleAttachmentList" :key="i">
      <image v-if="isImage(media)" mode="widthFix" style="width: 100%; height: 100%" :src="handlePath(media.ossKey)"></image>
      <video
        v-else-if="isVideo(media)"
        :key="i"
        :style="{ width: '100%', height: videoHeight + 'px' }"
        @loadedmetadata="calcVideoHeight"
        :src="handlePath(media.ossKey)"
        controls
      ></video>
    </view>
  </view>
</template>

<style scoped lang="scss">
.detail-container {
  background-color: #f1f3f5;
  min-height: 100vh;
  overflow-y: auto;
  .title {
    min-height: 107rpx;
    line-height: 1.5rem;
    font-weight: 600;
    font-size: 36rpx;
    color: #333333;
    margin-bottom: 24rpx;
    padding: 25rpx 24rpx;
    background-color: #ffffff;
    width: 750rpx;
    word-break: break-all;
    white-space: normal;
    box-sizing: border-box;
  }
  .content {
    background-color: #ffffff;
    padding: 0 24rpx 24rpx;
    .sub-title {
      height: 126rpx;
      line-height: 126rpx;
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
      text-align: center;
    }
    .content-text {
      font-weight: 400;
      font-size: 26rpx;
      color: #666666;
    }
  }
  .content-media {
    width: 100%;
    video {
      width: 100%;
    }
  }
}
</style>

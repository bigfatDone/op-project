<template>
  <view class="pages-business__live-training-history-playback" v-if="playbackUrl">
    <video
      style="width: 100vw; height: 100vh"
      :src="playbackUrl"
      @controlstoggle="controlstoggle"
      autoplay
      show-mute-btn
      objectFit="contain"
      controls
      id="videoId"
    ></video>
    <view class="video-area" v-if="showControls">
      <view class="video__speed-rate" @click="isShowRate = true" v-if="!isShowRate">倍数{{ speedRateLabel }}</view>
      <view class="op-flex op-flex-center" v-else>
        <view
          v-for="(item, index) in speedList"
          :key="index"
          @click="handleSpeed(item)"
          class="video__speed-rate"
          :style="{ color: item.value === speedRate ? 'red' : '#fff' }"
        >
          {{ item.label }}
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'

export default {
  data() {
    return {
      playbackUrl: '',
      videoContext: null,
      isShowRate: false,
      speedRateLabel: '1.0',
      speedRate: 1,
      showControls: true,
      speedList: [
        {
          label: '1.0',
          value: 1
        },
        {
          label: '1.25',
          value: 1.25
        },
        {
          label: '1.5',
          value: 1.5
        },
        {
          label: '2.0',
          value: 2
        }
      ]
    }
  },
  methods: {
    handlePath,
    getPlayback() {
      const videoFileList = this.$storage.getItem('LIVE_NOTIFY-HISTORY-PLAYBACK') || []
      this.playbackUrl = handlePath(videoFileList[0]?.path)
      this.$storage.removeItem('LIVE_NOTIFY-HISTORY-PLAYBACK')
    },
    handleSpeed(item) {
      this.speedRate = item.value
      this.speedRateLabel = item.label
      this.isShowRate = false

      this.videoContext.playbackRate(this.speedRate)
    },
    controlstoggle(event) {
      console.log(event, 'event')
      this.showControls = event.detail.show
    }
  },
  onReady() {
    this.videoContext = uni.createVideoContext('videoId', this)
  },
  onLoad() {
    this.getPlayback()
  },
  onUnload() {
    this.$jumpTo({ name: 'empty-page' })
  }
}
</script>

<style lang="scss" scoped>
.pages-business__live-training-history-playback {
  position: relative;
  .video-area {
    position: absolute;
    top: 0rpx;
    left: 0rpx;
    display: flex;
    font-size: 14rpx;
    align-items: center;
    margin: 10rpx;
    .video__speed-rate {
      border: 1px solid #272525;
      padding: 6rpx;
      border-radius: 38rpx;
      color: #fff;
      background: rgba(47, 46, 46, 0.5);
      margin-left: 10rpx;
    }
  }
}
</style>

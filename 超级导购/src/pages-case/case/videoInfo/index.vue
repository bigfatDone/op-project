<template>
  <view class="video">
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff"></sl-menu-button-left-area>
    <swiper class="video-swiper" circular :duration="duration" :current="swiperCurrent" vertical>
      <swiper-item class="video-swiper-item">
        <!-- wifi、5g下提前加载上一个、下一个视频 -->
        <video
          objectFit="contain"
          ref="videoInfo"
          playBtnPosision="center"
          id="videoInfo"
          :src="videoUrl"
          :autoplay="true"
          :loop="true"
          :showPlayBtn="false"
          :showMuteBtn="false"
          :custom-cache="false"
          :style="{ width: '100%', height: '100vh' }"
        ></video>
      </swiper-item>
    </swiper>
    <!-- 控制视频播放/暂停-->
    <view class="play-pause" @click.stop="handlePlayPause">
      <sl-icon v-if="!playing" name="bofang" color="#fff" size="40"></sl-icon>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      iconClick: handlePath('/MTDS/sale-tool-frontend/images/common/mask/videoBootIcon.png', 50),
      showSelectCategory: true,
      videoBootIcon: false,
      videoLoading: true,
      swiperCurrent: 0,
      playingVideo: null, // 当前播放中的视频对象
      mute: false, // 控制静音 （api暂时不支持）
      playing: true, // 是否播放中
      gestureTips: false, // 是否显示手势提示
      showPicker: false, // 是否显示手势提示
      categoryName: '',
      brandCategoryName: '',
      videoDetails: {},
      caseInfo: null,
      duration: 500, // swiper动画时长
      videoUrl: ''
    }
  },
  computed: {},
  methods: {
    handlePlayPause() {
      if (this.playing) {
        this.playing = false
        this.playingVideo.pause()
      } else {
        this.playing = true
        this.playingVideo.play()
      }
    },

    async pageInit(query) {
      this.duration = 0
      this.videoUrl = query.url
      this.playingVideo = uni.createVideoContext('videoInfo', this)
    }
  },
  onLoad(query) {
    this.pageInit(query)
  }
}
</script>

<style lang="scss" scoped>
.video {
  width: 100%;
  height: 100vh;
  background: #000;
  position: relative;
  .video-header {
    padding-left: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    .video-category-select {
      box-sizing: border-box;
      padding: 0 24rpx;
      margin-right: 24rpx;
      height: 100%;
      display: flex;
      align-items: center;
      background: rgba(0, 0, 0, 0.16);
      color: #fff;
      font-size: 28rpx;
      font-weight: 400;
      border-radius: 32rpx;
      border: 1rpx solid rgba(224, 224, 224, 0.2);
    }
  }
}
.video-swiper {
  width: 100%;
  height: 100vh;
  z-index: 1;
  .video-swiper-item {
    width: 100%;
    height: 100vh;
    position: relative;
  }
}
.video-category {
  white-space: nowrap;
  width: 100%;
  padding: 0 20rpx;
  .video-category-item {
    display: inline-block;
    margin-right: 20rpx;
    text-align: center;
    font-size: 36rpx;
    .category {
      display: inline-block;
      font-size: 24rpx;
      padding: 15rpx 32rpx;
      box-sizing: border-box;
      text-align: center;
      color: #fff;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 32rpx;
    }
    .active {
      background: #313e8a;
    }
  }
  .video-category-item:last-child {
    margin-right: 40rpx !important;
  }
}
.video-case {
  position: fixed;
  bottom: 50px;
  left: 0;
  color: #fff;
  flex-direction: row-reverse;
  padding-left: 40rpx;
  max-width: 80%;
  word-wrap: normal;
  .video-case-info {
    margin: 20rpx 0;
    background: #fff;
    border-radius: 10rpx;
    padding: 10rpx 20rpx;
    display: flex;
    align-items: center;
    .video-case-info-title {
      text-align: right;
      display: flex;
      flex-direction: column;
      justify-content: space-around;
      .title {
        color: #000;
      }
      .btn {
        margin-top: 20rpx;
        color: #4387ff;
      }
    }
  }
  .video-case-title {
    font-size: 28rpx;
    margin-top: 10rpx;
  }
  .video-case-subject {
    font-size: 24rpx;
    margin: 24rpx 0;
    color: #ffd9a5;
    font-size: 400;
  }
  .video-case-search {
    font-size: 24rpx;
    margin-top: 20rpx;
    display: flex;
  }
}
.play-pause {
  position: fixed;
  top: 50%;
  left: 50%;
  width: 100px;
  height: 100px;
  margin-left: -50px;
  margin-top: -50px;
  padding: 30px;
  box-sizing: border-box;
}
.gesture-tips {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10;
  .tips {
    width: 360rpx;
    position: absolute;
    top: 50%;
    left: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    margin-top: -180rpx;
    margin-left: -180rpx;
    animation-name: myfirst;
    animation-duration: 5s; // 播放周期
    animation-timing-function: linear;
    animation-delay: 2s; // 2秒后开始
    animation-iteration-count: infinite; //无限次播放
    animation-direction: normal;
    .tips-img {
      margin-left: 120rpx;
    }
    .tips-text {
      margin-top: 30rpx;
      width: 360rpx;
      height: 80rpx;
      line-height: 80rpx;
      text-align: center;
      background: #000000;
      border-radius: 17px;
      opacity: 0.5;
      color: #fff;
      font-size: 32rpx;
      font-weight: 400;
    }
  }
}
.swiper-overlay {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
}
.loading-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  margin-top: -60rpx;
  margin-left: -60rpx;
  width: 120rpx;
  height: 120rpx;
  display: flex;
  align-items: enter;
  flex-direction: column;
}
@keyframes myfirst {
  0% {
    transform: translateY(0px);
  }
  10% {
    transform: translateY(0px);
  }
  25% {
    transform: translateY(-100px);
  }
  40% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(0);
  }
  60% {
    transform: translateY(0);
  }
  75% {
    transform: translateY(100px);
  }
  90% {
    transform: translateY(0px);
  }
  100% {
    transform: translateY(0px);
  }
}
.icon-click {
  position: absolute;
  top: 50rpx;
  left: 80rpx;
  z-index: 99;
  animation-name: click;
  animation-duration: 2s; // 播放周期
  // animation-timing-function: linear;
  animation-delay: 0s; // 2秒后开始
  animation-iteration-count: infinite; //无限次播放
  // animation-direction: normal;
}
@keyframes click {
  0% {
    top: 50rpx;
    left: 80rpx;
  }
  10% {
    top: 54rpx;
    left: 80rpx;
  }
  20% {
    top: 50rpx;
    left: 80rpx;
  }
  30% {
    top: 54rpx;
    left: 80rpx;
  }

  60% {
    top: 54rpx;
    left: 246rpx;
  }
  70% {
    top: 50rpx;
    left: 246rpx;
  }
  80% {
    top: 54rpx;
    left: 246rpx;
  }
  90% {
    top: 50rpx;
    left: 246rpx;
  }
  100% {
    top: 50rpx;
    left: 246rpx;
  }
}
</style>

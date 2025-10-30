<template>
  <view class="video">
    <view class="op-copy" v-if="copyRole">
      <u-button type="primary" shape="circle" size="small" @click="$copyText(videoList[swiperCurrent].id)">复制ID</u-button>
    </view>
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff" :iconSize="12" />
    <swiper
      class="video-swiper"
      circular
      :duration="duration"
      :current="swiperCurrent"
      vertical
      @change="swiperChange"
      v-if="videoList.length"
    >
      <swiper-item class="video-swiper-item" v-for="(item, index) in videoList" :key="index">
        <video
          v-if="index === swiperCurrent"
          objectFit="contain"
          :ref="item.id"
          playBtnPosision="center"
          :id="item.id"
          :src="item.video"
          :autoplay="false"
          :loop="true"
          :showPlayBtn="false"
          :showMuteBtn="false"
          :custom-cache="false"
          style="width: 100vw; height: 100vh"
        ></video>
        <view class="video-case">
          <view v-if="caseInfo" class="video-case-info">
            <view class="op-m-r-20">
              <sl-image :src="caseInfo.coverImg" width="80px" height="auto" mode="widthFix"></sl-image>
            </view>
            <view class="video-case-info-title">
              <view class="title">{{ caseInfo.title || '' }}</view>
              <view class="btn">查看详情</view>
            </view>
          </view>
          <view class="video-case-title">{{ currentVideo.name || '' }}</view>
          <view class="video-case-subject">#{{ currentVideo.categoryName || '' }}</view>
          <view class="video-case-search" v-if="caseInfo">
            <u-icon name="search" size="15" color="#fff"></u-icon>
            #找视频中提到的#{{ caseInfo.keyword }}#产品
          </view>
        </view>
      </swiper-item>
    </swiper>
    <!-- 控制视频播放/暂停-->
    <view class="play-pause" @click.stop="handlePlayPause">
      <sl-icon v-if="!playing" name="bofang" color="#fff" size="40"></sl-icon>
    </view>
    <!-- 用于控制用户过快切换swiper -->
    <view class="swiper-overlay" v-if="!canSwiperChange"></view>
    <!-- 分包组件只能放在页面级，不能放在组件级-->
    <u-transition :show="videoLoading" :customStyle="loadingStyle"></u-transition>
  </view>
</template>

<script>
import { handlePath, isJSON, judgeRole } from '@/utils/tools'
export default {
  data() {
    return {
      videoLoading: true,
      videoId: '',
      landscapeVideo: null,
      videoList: [],
      swiperCurrent: 0,
      playingVideo: null, // 当前播放中的视频对象
      playing: true, // 是否播放中
      canSwiperChange: true, // 用于限制用户过快切换swiper
      videoDetails: {},
      caseInfo: null,
      params: {
        categoryId: 12,
        keyWord: '',
        customerId: '',
        orderBy: '',
        desc: true,
        categoryIds: '',
        pageNo: 1,
        pageSize: 100
      },
      duration: 500, // swiper动画时长
      loadingStyle: { position: 'fixed', top: 0, left: 0, zIndex: 5, width: '100vw', height: '100vh', background: 'rgba(0,0,0,.5)' }
    }
  },
  computed: {
    // 当前播放中的视频数据
    currentVideo() {
      return this.videoList.length ? this.videoList[this.swiperCurrent] : null
    },
    // 是否存在复制ID权限
    copyRole() {
      return judgeRole('SALE-TOOL-GROUP-COPY')
    }
  },
  methods: {
    /*
      load 是否调用视频详情接口，random，视频列表是否随机排序
    */
    async getVideoList(pageNo = 1, random = true, load = true) {
      this.videoLoading = true
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        this.playingVideo = null
        this.videoList = []
      }
      const { status, data, message } = await this.$http('material/materialArticlePage', this.params, {
        loading: false
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.total = data.total
      const list = data?.records.map((item) => {
        return { ...item, video: '', businessType: 'VIDEO' }
      })
      // 随机排序
      random && list.sort(() => Math.random() - 0.5)
      if (pageNo === 1) {
        let newList = list
        if (this.landscapeVideo) {
          newList = list.filter((item) => {
            return item.id !== this.landscapeVideo.id
          })
          newList.unshift(this.landscapeVideo)
        }
        this.videoList = newList
        // 清空首页视频，防止下次获取列表再次插入
        this.landscapeVideo = null
      } else {
        this.videoList = this.videoList.concat(list)
      }
      load && (await this.getVideoDetails())
    },
    async getVideoDetails() {
      if (!this.videoList.length) {
        this.$Toast('在当前分类下暂无数据')
        this.videoLoading = false
        return
      }
      if (this.videoList[this.swiperCurrent]['video']) {
        this.videoDetails = this.videoList[this.swiperCurrent]['videoDetails'] || {}
        this.caseInfo = this.videoList[this.swiperCurrent]['caseInfo'] || null
      } else {
        const params = {
          categoryId: this.videoList[this.swiperCurrent]['categoryId'],
          articleId: this.videoList[this.swiperCurrent]['id']
        }
        const { status, data, message } = await this.$http('material/materialArticleDetail', params, {
          loading: false
        })
        if (!status) {
          this.$Toast(message || '数据获取失败')
          return
        }
        // 获取案例id
        this.getCaseInfo(data.extendInfo)
        this.videoList[this.swiperCurrent]['videoDetails'] = data
        this.videoDetails = data
        this.videoList[this.swiperCurrent]['video'] = this.getVideoUrl(data)
      }
      this.playingVideo = uni.createVideoContext(this.videoList[this.swiperCurrent]['id'], this)
      this.playing = true
      // 用nextTick有时候会报错，应该是视频加载需要一点点时间
      setTimeout(() => {
        this.playingVideo.play()
        this.videoLoading = false
      }, 1000)
    },
    async getCaseInfo(info) {
      if (!info) {
        return
      }
      const extendInfo = JSON.parse(info)
      if (!extendInfo.material) {
        return
      }
      const { status, data, message } = await this.$http('case/getCaseDetailV2', { caseId: extendInfo.material }, { loading: false })
      if (!status) {
        this.$Toast(message || '详情获取失败')
        return
      }
      if (data.exist) {
        this.videoList[this.swiperCurrent]['caseInfo'] = this.caseInfo = {
          ...data,
          coverImg: handlePath(data.coverImg, 720, true),
          keyword: extendInfo?.keyword
        }
      }
    },
    getVideoUrl(data) {
      // console.log('getVideoUrl data', data)
      // 同步需求后，所有视频都存在同一个地方
      if (isJSON(data.content)) {
        const content = JSON.parse(data.content)
        // console.log('content', content)
        const video = content.videoList[0]
        const src = video.ossKey || video.url || video.path || video.src
        console.log('getVideoUrl src', handlePath(src))
        return handlePath(src)
      }
      return ''
    },
    async swiperChange({ detail }) {
      this.videoLoading = true
      this.playingVideo && this.playingVideo.stop()
      this.playingVideo = null
      this.caseInfo = null
      this.swiperCurrent = detail.current
      await this.getVideoDetails()
      if (this.videoList.length < this.total && (detail.current + 1) % 100 === 99) {
        await this.getVideoList(this.params.pageNo + 1, false)
      }
      this.canSwiperChange = false
      setTimeout(() => {
        this.canSwiperChange = true
      }, 500)
    },
    handlePlayPause() {
      if (this.playing) {
        this.playing = false
        this.playingVideo.pause()
      } else {
        this.playing = true
        this.playingVideo.play()
      }
    },
    handleQueryParams() {
      const projectionParams = uni.getStorageSync('projectionParams') ? JSON.parse(uni.getStorageSync('projectionParams')) : {}
      Object.keys(projectionParams).forEach((key) => {
        if (key in this.params) {
          this.params[key] = projectionParams[key]
        }
      })
    },
    async pageInit(query) {
      this.handleQueryParams()
      this.duration = 0

      if (query?.videoId && query?.categoryId) {
        this.landscapeVideo = null
        // 页面后退重新加载列表，切换swiperCurrent会自动获取详情并播放视频
        await this.getVideoList(1, true, false)
        this.setSwiperCurrent(query.videoId)
      } else {
        this.landscapeVideo = uni.getStorageSync('landscapeVideo')
        await this.getVideoList()
      }
      this.duration = 500
    },
    // 设置当前播放视频
    setSwiperCurrent(id) {
      this.videoList.forEach((item, index) => {
        if (item.id === id) {
          if (this.swiperCurrent === index) {
            this.swiperChange({ detail: { current: index } })
          } else {
            this.swiperCurrent = index
          }
        }
      })
      this.duration = 500
    }
  },
  onLoad(query) {
    this.pageInit(query)
  },
  onUnload() {
    uni.setStorageSync('projectionParams', '')
    this.$jumpTo({ name: 'empty-page' })
  }
}
</script>

<style lang="scss" scoped>
.video {
  width: 100vw;
  height: 100vh;
  background: #000;
  position: relative;
  overflow: hidden;
  .video-category-select {
    height: 100%;
    display: flex;
    align-items: center;
    padding-left: 20rpx;
    .video-category-select-item {
      background: rgba(0, 0, 0, 0.4);
      color: #fff;
      font-size: 14rpx;
      font-weight: 400;
      border-radius: 32rpx;
      display: flex;
      padding: 8rpx 50rpx;
    }
  }
  .video-swiper {
    width: 100vw;
    height: 100vh;
    z-index: 1;
    .video-swiper-item {
      width: 100vw;
      height: 100vh;
      position: relative;
    }
  }
  .video-category {
    white-space: nowrap;
    width: 100vw;
    .video-category-item {
      display: inline-block;
      width: 25%;
      text-align: center;
      font-size: 18rpx;
      .category {
        display: inline-block;
        font-size: 12rpx;
        padding: 15rpx 32rpx;
        box-sizing: border-box;
        text-align: center;
        color: #fff;
        background: rgba(0, 0, 0, 0.2);
        border-radius: 32rpx;
      }
    }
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
    font-size: 14rpx;
    margin-top: 10rpx;
  }
  .video-case-subject {
    font-size: 12rpx;
    margin-top: 10rpx;
  }
  .video-case-search {
    font-size: 12rpx;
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
  width: 100vw;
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
      font-size: 16rpx;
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
</style>

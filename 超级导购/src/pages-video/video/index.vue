<template>
  <view class="video">
    <view class="op-copy" v-if="copyRole">
      <u-button type="primary" shape="circle" size="small" @click="$copyText(videoList[swiperCurrent].id)">复制ID</u-button>
    </view>
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff">
      <u-search
        v-if="showSearch"
        placeholder="搜索"
        :height="menuButton.height - 2 + 'px'"
        :animation="true"
        :disabled="true"
        :clearabled="false"
        borderColor="rgba(224,224,224,0.2)"
        bgColor="rgba(0,0,0,0.16)"
        placeholderColor="#fff"
        searchIconColor="#BEBECC"
        :inputStyle="{ background: 'none', color: '#fff', fontSize: '13px' }"
        :actionStyle="{ background: '#313e8a', borderRadius: '32rpx', color: '#fff', padding: '8rpx 0' }"
        @click="jumpToSearch"
      ></u-search>
    </sl-menu-button-left-area>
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
        <!-- wifi、5g下提前加载上一个、下一个视频 -->
        <video
          v-if="
            (['wifi', '5g'].includes('networkType') && (index - 1 === swiperCurrent || index + 1 === swiperCurrent)) ||
            index === swiperCurrent
          "
          objectFit="contain"
          :ref="item.id"
          playBtnPosision="center"
          :id="item.id"
          :src="item.video"
          :autoplay="true"
          :muted="!(index === swiperCurrent)"
          :loop="index === swiperCurrent"
          :showPlayBtn="false"
          :showMuteBtn="false"
          :custom-cache="false"
          :style="{ width: index === swiperCurrent ? '100%' : 0, height: index === swiperCurrent ? '100vh' : 0 }"
        ></video>
        <view class="video-case">
          <view v-if="caseInfo" class="video-case-info" @click="jumpToCase">
            <view class="op-m-r-20">
              <sl-image :src="caseInfo.coverImg" width="80px" height="auto" mode="widthFix"></sl-image>
            </view>
            <view class="video-case-info-title">
              <view class="title">{{ caseInfo.title || '' }}</view>
              <view class="btn">查看详情</view>
            </view>
          </view>
          <view class="video-case-title">{{ item.name || videoDetails.name || '' }}</view>
          <view class="video-case-subject" @click="jumpToSubject(videoDetails.categoryId)">
            #{{ item.categoryName || videoDetails.categoryName || '' }}
          </view>
          <view class="video-case-search" v-if="caseInfo" @click="jumpToOverallCase">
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
    <!-- 手势提示图片 -->
    <view @click="hideGestureTips" v-if="gestureTips" class="gesture-tips">
      <view class="tips">
        <sl-image class="tips-img" :src="videoTips" width="120px" height="auto" mode="widthFix"></sl-image>
        <view class="tips-text">上下滑动切换视频</view>
      </view>
    </view>
    <!-- <view style="display: inline-block; background: rgba(0, 0, 0, 0.5); padding: 6rpx 12rpx; font-size: 24rpx; border-radius: 10rpx">
      今日10个导购已收藏
    </view> -->
    <!-- 底部分享弹窗区 -->
    <BahaviorHandle
      ref="BahaviorHandle"
      v-model="behaviorStatus"
      :categoryId="videoDetails.categoryId"
      :businessId="videoDetails.id"
      :businessName="videoDetails.name"
      :businessType="videoDetails.source"
      :shareData="shareData"
      :projectionParams="params"
      @share="showSharePopup"
      @handleDownload="handleDownload"
    ></BahaviorHandle>
    <!-- 用于控制用户过快切换swiper -->
    <view class="swiper-overlay" v-if="!canSwiperChange"></view>
    <!-- 分包组件只能放在页面级，不能放在组件级-->
    <SharePopup ref="SharePopup" detailType="case" :shareData="shareData" @confirm="onShareConfirm" biType="video"></SharePopup>
    <u-transition :show="videoLoading" :customStyle="loadingStyle"></u-transition>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath, isJSON, judgeRole, isObject } from '@/utils/tools'
import BahaviorHandle from '@/pages-video/components/behavior-handle/index'
import SharePopup from '@/root-components/share-popup/index.vue'
import env from '@/utils/env'
const videoTips = `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/videoTips.png`
export default {
  components: { BahaviorHandle, SharePopup },
  data() {
    return {
      videoTips,
      videoLoading: true,
      videoId: '',
      menuDataList: [], // mcs视频模块菜单数据
      videoList: [],
      swiperCurrent: 0,
      playingVideo: null, // 当前播放中的视频对象
      mute: false, // 控制静音 （api暂时不支持）
      playing: true, // 是否播放中
      gestureTips: false, // 是否显示手势提示
      canSwiperChange: true, // 用于限制用户过快切换swiper
      videoDetails: {},
      caseInfo: null,
      // 胶囊按钮的位置
      menuButton: {
        height: 0,
        width: 0,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
      },
      shareData: {
        title: '',
        image: '',
        shareType: 'sale-tool-video',
        videoId: '',
        categoryId: '',
        isOboli: 'no'
      },
      // 用户行为状态
      behaviorStatus: {
        PRAISE_NUM: 0,
        COLLECT_NUM: 0,
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      },
      params: {
        categoryId: '988785330705104896',
        keyWord: '',
        customerId: '',
        orderBy: '',
        desc: true,
        categoryIds: '',
        pageNo: 1,
        pageSize: 100
      },
      duration: 500, // swiper动画时长
      loadingStyle: { position: 'fixed', top: 0, left: 0, zIndex: 5, width: '100%', height: '100vh', background: 'transparent' },
      networkType: null, // 网络状态 wifi 2g 3g 4g 5g unknown none
      categoryIds: '',
      timer: null,
      second: 0,
      showSearch: true
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    userInfoId() {
      return this.userInfo?.id || 'userInfoId'
    },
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
    async getCategoryList() {
      // 获取视频模块品牌结构，为后续分享判断是否欧铂丽欧铂尼做准备
      const { status, data, message } = await this.$http(
        'business/selectCatalogTreePerm',
        {
          id: '988785330705104896',
          hostUserId: this.userInfo?.id || ''
        },
        { loading: '正在加载' }
      )
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.menuDataList = data?.children || []
      // console.log('menuDataList', this.menuDataList)
      // 获取品牌名称
      this.menuDataList.forEach((x) => {
        try {
          const str = x.expandInfo || ''
          const expandInfo = isJSON(str) ? JSON.parse(str) : {}
          x.brand = expandInfo.brand || ''
        } catch (error) {
          x.brand = ''
          // console.log('currentBrand error', error)
        }
      })
    },

    // 隐藏手势提示
    hideGestureTips() {
      this.gestureTips = false
      const videoGestureTips = isObject(uni.getStorageSync('videoGestureTips')) ? uni.getStorageSync('videoGestureTips') : {} || {}
      videoGestureTips[this.userInfoId] = 'hide'
      uni.setStorageSync('videoGestureTips', videoGestureTips)
    },
    /*
      load 是否调用视频详情接口，random，视频列表是否随机排序
    */
    async getVideoList(pageNo = 1, random = true, load = true) {
      this.videoLoading = true
      this.params.pageNo = pageNo
      if (pageNo === 1) {
        this.swiperCurrent = 0
        this.playingVideo = null
        this.videoList = []
      }
      // const { status, data, message } = await this.$http('business/selectArticlePage', this.params, {
      //   loading: false
      // })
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
        this.videoList = list
      } else {
        this.videoList = this.videoList.concat(list)
      }
      load && (await this.getVideoDetails())
    },
    async getVideoDetails() {
      if (!this.videoList.length) {
        // this.$Toast('在当前分类下暂无数据')
        this.videoLoading = false
        return
      }
      if (this.videoList[this.swiperCurrent]?.video) {
        this.videoDetails = this.videoList[this.swiperCurrent]['videoDetails'] || {}
        this.caseInfo = this.videoList[this.swiperCurrent]['caseInfo'] || null
        this.$refs.BahaviorHandle.behaviorStatus = {
          PRAISE: !!this.videoDetails.hasPraised,
          COLLECT: !!this.videoDetails.hasCollected,
          PRAISE_NUM: this.videoDetails.praiseNum || 0,
          COLLECT_NUM: this.videoDetails.collectNum || 0
        }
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
        uni.setStorageSync('landscapeVideo', this.videoList[this.swiperCurrent])
        this.$refs.BahaviorHandle.behaviorStatus = {
          PRAISE: !!data.hasPraised,
          COLLECT: !!data.hasCollected,
          PRAISE_NUM: data.praiseNum || 0,
          COLLECT_NUM: data.collectNum || 0
        }
        this.videoList[this.swiperCurrent]['video'] = this.getVideoUrl(data)
      }
      this.behaviorCreate(this.videoDetails, 'VIEW')
      this.playingVideo = uni.createVideoContext(this.videoList[this.swiperCurrent]['id'], this)
      this.playing = true
      this.setShareData()
      // 用nextTick有时候会报错，应该是视频加载需要一点点时间
      setTimeout(() => {
        this.playingVideo && this.playingVideo.seek(0.2)
      }, 100)
      setTimeout(() => {
        this.playingVideo && this.playingVideo.play()
        this.videoLoading = false
      }, 500)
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
        // console.log('getVideoUrl src', handlePath(src, 720, true))
        return handlePath(src)
      }
      return ''
    },
    setShareData() {
      const categoryIds = this.videoDetails.categoryIds || []
      const currentBrand = this.menuDataList.find((x) => categoryIds.includes(x.id))?.brand || ''
      this.shareData = {
        title: this.videoDetails.name,
        image: handlePath(this.videoList[this.swiperCurrent].video, 720, true),
        videoId: this.videoList[this.swiperCurrent].id,
        categoryId: this.videoDetails.categoryId,
        shareType: 'sale-tool-video',
        isOboli: currentBrand === 'brand_oboli' ? 'yes' : 'no',
        isOboni: currentBrand === 'brand_oboni' ? 'yes' : 'no'
      }
      // console.log('this.shareData', this.shareData)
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
        this.playingVideo && this.playingVideo.play()
      }
    },
    showSharePopup() {
      this.$refs.SharePopup.show()
    },
    // 转发回调
    onShareConfirm() {
      this.$refs.BahaviorHandle.behaviorCreate('SHARE')
    },
    jumpToSearch() {
      this.duration = 0
      this.$jumpTo({ name: 'overall-search', params: { type: 'CMS_VIDEO_RECOMMEND' } })
    },
    jumpToSubject(id = null) {
      const categoryId = id || this.currentVideo.categoryId || this.videoDetails.categoryId
      this.duration = 0
      this.$jumpTo({
        name: 'video-subject',
        params: { categoryId }
      })
    },
    jumpToCase() {
      this.$jumpTo({
        name: 'case-info',
        params: { caseId: this.caseInfo.id, businessType: this.caseInfo.type }
      })
    },
    jumpToOverallCase() {
      this.$jumpTo({ name: 'overall-searchResult', params: { keyWord: '' } })
    },
    // 创建查看记录
    async behaviorCreate(item, type) {
      const params = {
        businessId: item?.id,
        businessName: item?.name,
        businessType: item?.source,
        actionType: type // 'VIEW'
      }
      try {
        this.$http('case/behaviorCreate', params)
      } catch (error) {
        console.error('behaviorCreate', error)
      }
    },
    async pageInit(query) {
      this.duration = 0
      // 设置胶囊按钮位置
      const menuButton = uni.getMenuButtonBoundingClientRect()
      Object.keys(menuButton).forEach((key) => {
        this.menuButton[key] = menuButton[key]
      })
      if (query?.from === 'overall') {
        this.showSearch = false
      }
      await this.getCategoryList()

      // 检测网络
      await new Promise((resolve) => {
        uni.getNetworkType({
          success: async ({ networkType }) => {
            this.networkType = networkType

            // 判断 “建议使用wifi” 是否已经提示过 如没有添加 当天当前账号提示一次
            const addedToWifi = uni.getStorageSync('ADDED_TO_WIFI') || {}
            const nowDate = this.$u.timeFormat(new Date(), 'yyymmdd')
            const guideCloseDate = addedToWifi[this.userInfoId]
            const isAddWifi = !!(!guideCloseDate || nowDate - guideCloseDate >= 1)

            if (networkType === 'wifi' || !isAddWifi) {
              resolve()
            } else {
              uni.showModal({
                content: '当前使用移动网络，建议使用WiFi',
                showCancel: false,
                confirmText: '确定',
                success: async () => {
                  resolve()
                }
              })

              // 默认当天当前账号提示一次
              const addedToWifi = uni.getStorageSync('ADDED_TO_WIFI') || {}
              addedToWifi[this.userInfoId] = this.$u.timeFormat(new Date(), 'yyymmdd')
              uni.setStorageSync('ADDED_TO_WIFI', addedToWifi)
            }
          }
        })
      })

      // 需要定位到指定视频的话需要同时带上videoId和categoryId
      if (query?.videoId && query?.categoryId) {
        this.params.categoryId = query.categoryId
        // 页面后退重新加载列表，切换swiperCurrent会自动获取详情并播放视频
        await this.getVideoList()
        this.setSwiperCurrent(query.videoId)
      } else {
        await this.getVideoList()
      }
      this.duration = 500

      // 手势提示
      const videoGestureTips = uni.getStorageSync('videoGestureTips') || {}
      this.gestureTips = !videoGestureTips[this.userInfoId]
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
    },
    handleDownload() {
      this.$storage.setItem('downloadIV', this.videoList[this.swiperCurrent]?.video ? [this.videoList[this.swiperCurrent].video] : [])
      this.$jumpTo({
        name: 'download-image-video',
        params: {}
      })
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

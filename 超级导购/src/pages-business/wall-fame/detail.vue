<template>
  <view>
    <scroll-view v-if="articleInfo" :scroll-y="true" class="scroll-content">
      <view class="swiper">
        <u-swiper
          :list="swiperList"
          @change="(e) => (currentSwiper = e.current)"
          :autoplay="true"
          indicatorStyle="right: 20px"
          height="562rpx"
        >
          <template #indicator>
            <view class="indicator-num op-p-x-base">
              <text class="indicator-num__text">{{ currentSwiper + 1 }}/{{ swiperList.length }}</text>
            </view>
          </template>
        </u-swiper>
      </view>
      <view class="title op-bg-fff op-p-t-lg op-p-x-lg">{{ articleInfo.title || '' }}</view>
      <view class="op-flex op-flex-between op-flex-y-center op-bg-fff op-p-b-lg op-p-x-lg">
        <view class="behavior op-p-t-lg">
          <view class="behavior-item op-m-r-lg">
            <u-icon
              :label="`浏览 ${handleCount(articleInfo.viewCount)}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#666"
              name="eye"
              color="#666"
              size="24rpx"
            ></u-icon>
          </view>
          <!-- 产品说先隐藏 收藏功能 -->
          <!-- <view class="behavior-item">
            <u-icon
              :label="`收藏 ${handleCount(articleInfo.collectCount)}`"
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
          </view> -->
        </view>
        <view v-if="articleInfo.attachmentList.length" class="op-flex op-flex-y-center file-download" @click="toDownload">
          <view class="op-m-r-10"><u-icon name="attach" color="#4367ff" size="18"></u-icon></view>
          附件下载
        </view>
      </view>
      <view class="detail op-p-t-lg op-m-t-lg op-p-x-lg op-bg-fff">
        <view class="op-flx op-flex-x-center">详情介绍</view>
        <view class="detail-file">
          <view class="op-m-t-lg" v-for="(file, fileIndex) in fileList" :key="fileIndex">
            <sl-image-custom
              v-if="isImage(file)"
              width="100%"
              mode="widthFix"
              radius="8rpx"
              :src="file"
              :isPreview="true"
              :previewImages="fileList.filter((path) => isImage(path))"
              :watermark="true"
            ></sl-image-custom>
            <sl-video
              v-if="isVideo(file)"
              :isShow="true"
              :src="file"
              videoWidth="100%"
              videoHeight="380rpx"
              radius="8rpx"
              iconColor="#fff"
              isPreview
            ></sl-video>
          </view>
        </view>
        <!-- <view class="detail-expand op-p-y-lg">{{ articleInfo.expandData || '' }}</view> -->
      </view>
    </scroll-view>

    <ShareFooter
      v-if="articleInfo"
      biType="honor_wall_relation"
      :businessId="articleInfo.id"
      :businessName="articleInfo.title"
      businessType="honor_wall_relation"
      v-model="behaviorStatus"
      :list="['PRAISE']"
      :shareData="shareData"
      :showDownload="!!fileList.length"
      :isCustomBehavior="true"
      @download="downloadFn"
      @share="onShare"
      @CollectDataChange="behaviorSave('collect')"
      @PraiseDataChange="behaviorSave('praise')"
      @ShareChange="behaviorSave('share')"
      :timelineIsShow="false"
    ></ShareFooter>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, isImage, isVideo, judgeRole, handleCount, getQrCodeCreate } from '@/utils/tools'
import env from '@/utils/env'
import ShareFooter from '@/root-components/share-footer'

export default {
  components: {
    ShareFooter
  },
  data() {
    return {
      mpCodeUrl: '',
      currentSwiper: 0,
      options: null,
      isOboli: '',
      isOboni: '',
      // 素材详情
      articleInfo: null,
      // 文章详情下所有的图片、视频
      imageVideoList: [],
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      }
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo']),
    shareData() {
      return {
        title: this.articleInfo?.title || '',
        image: this.handlePath(this.articleInfo?.coverImage || ''),
        shareType: 'honorWall',
        fromApplication: 'sale-tool',
        id: this.articleInfo?.id || '',
        isOboli: this.isOboli,
        isOboni: this.isOboni
      }
    },
    swiperList() {
      return this.articleInfo?.coverImage ? [this.articleInfo.coverImage] : []
    },
    fileList() {
      if (!this.articleInfo?.content?.length) {
        return this.articleInfo?.coverImage ? [this.articleInfo.coverImage] : []
      }
      return (this.articleInfo?.content || []).map((item) => item.ossKey || item.fullPath)
    },
    videList() {
      return this.fileList.filter(isVideo)
    }
  },
  methods: {
    isVideo,
    isImage,
    handleCount,
    handlePath,
    judgeRole,
    async getInfo(id) {
      if (!id) {
        return
      }
      uni.showLoading()
      const { status, data, message } = await this.$http('HonorWall/honorWallSelectInfo', { id: id })
      if (!status) {
        uni.hideLoading()
        uni.showToast({ title: message, icon: 'none', duration: 3000 })
        return
      }
      this.articleInfo = data
      this.articleInfo.viewCount = (data?.counterInfo?.viewCount || 0) + 1
      this.articleInfo.collectCount = data?.counterInfo?.collectCount || 0
      this.behaviorStatus.COLLECT = !!data?.isCollect
      this.behaviorStatus.PRAISE = !!data?.isPraise
      this.articleInfo.content = JSON.parse(data.content)
      this.behaviorSave('view')
      this.handleClassifyDepart(data)
      uni.setNavigationBarTitle({ title: data.title })
      uni.hideLoading()
    },
    async handleClassifyDepart(resData) {
      const { status, data } = await this.$http('HonorWall/honorBelongClassify', { honorWallId: resData.id })
      if (!status || !data?.length) {
        return
      }
      if (data.length === 1) {
        this.isOboli = data[0] === 'OB-OBL1' ? 'yes' : ''
        this.isOboni = data[0] === 'OP-MM0' ? 'yes' : ''
      }
    },
    toDownload() {
      this.$jumpTo({
        name: 'mcs-attach-download',
        params: {
          fameWallId: this.articleInfo.id
        }
      })
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      if (!this.shareData) {
        return
      }
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
    },
    downloadFn() {
      this.initMpCodeUrl()
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          marketClassify: ''
        }
      })
    },
    // 处理所有图片、视频
    handleAllImageVideo() {
      this.$storage.setItem('downloadIV', [...this.fileList.map((item) => this.handlePath(item)), this.articleInfo.coverImage])
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      const _options = this.$deepClone(this.options) || {}
      _options.shareData = this.shareData
      this.$storage.setItem('downloadIVMpOptions', _options)
    },
    // 底部菜单分享回调
    onShare() {
      this.handleAllImageVideo()
    },
    // 上报浏览行为
    async behaviorSave(actionType) {
      if (!this.articleInfo?.id || !actionType) {
        return
      }
      console.log(actionType.toUpperCase() + ':', this.behaviorStatus[actionType.toUpperCase()])
      const api =
        actionType === 'view' || actionType === 'share' || !this.behaviorStatus[actionType.toUpperCase()]
          ? 'business/saveBehavior'
          : 'business/cancelBehavior'

      const { status, message } = await this.$http(api, {
        businessType: 'honor_wall',
        businessIdList: [this.articleInfo.id],
        actionType: actionType,
        appType: 'B',
        appCode: env.appCode,
        subAppCode: env.subAppCode
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.$nextTick(() => {
        if (actionType === 'view') {
          uni.$emit('update-honor-list')
          return
        }
        if (actionType === 'share') {
          return
        }
        if (actionType === 'collect') {
          this.articleInfo.collectCount = this.articleInfo.collectCount + (this.behaviorStatus[actionType.toUpperCase()] ? -1 : 1)
        }
        this.behaviorStatus[actionType.toUpperCase()] = !this.behaviorStatus[actionType.toUpperCase()]
      })
    }
  },
  onLoad(query) {
    this.options = query
    this.getInfo(query.id)
  }
}
</script>

<style lang="scss" scoped>
.scroll-content {
  box-sizing: border-box;
  height: 88vh;
  .swiper {
    .indicator-num {
      height: 40rpx;
      line-height: 40rpx;
      background: #00000066;
      border-radius: 20rpx;
      .indicator-num__text {
        font-family: PingFangSC-Regular;
        font-weight: 400;
        font-size: 24rpx;
        color: #ffffff;
      }
    }
  }
  .title {
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 40rpx;
    color: #333333;
  }
  .behavior {
    display: flex;
    font-weight: 400;
    color: #333333;
    &-item {
      /deep/ .u-icon {
        margin-right: 8rpx;
      }
    }
  }
  .file-download {
    height: 80rpx;
    color: #4367ff;
    font-size: 24rpx;
  }
  .expand {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    letter-spacing: 0;
    line-height: 46rpx;
  }
}
</style>

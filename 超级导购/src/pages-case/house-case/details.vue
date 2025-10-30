<template>
  <view class="house-case-details" v-if="caseDetail">
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <scroll-view id="scrollView" :style="{ height: scrollHeight }" scroll-y>
      <div class="op-relative">
        <u-swiper
          :list="imageList"
          height="562rpx"
          indicator
          indicatorMode="line"
          indicatorActiveColor="#4367ff"
          indicatorInactiveColor="#FFF"
          @click="swiperClick"
        ></u-swiper>
      </div>
      <view class="house-info op-bg-fff">
        <view class="info-title">{{ caseDetail.specsInfo || '' }}</view>
        <view class="info-label op-m-t-lg">
          建筑面积
          <span class="info-value">{{ caseDetail.buildArea || '' }}</span>
        </view>
        <view class="info-label op-m-t-lg">
          套内面积
          <span class="info-value">{{ caseDetail.buildArea || '' }}</span>
        </view>
        <view class="info-label op-m-t-lg">
          所属小区
          <span style="color: #4367ff" class="op-m-l-lg info-value" @click="toMore">{{ caseDetail.commName || '' }}</span>
        </view>
      </view>
      <view class="house-more op-m-t-lg op-bg-fff">
        <view class="op-flex op-flex-between op-flex-y-center">
          <view class="more-title">本楼盘其他户型</view>
          <view class="more-tag" @click="toMore">更多></view>
        </view>
        <view class="more-list op-m-t-lg op-flex">
          <view v-for="(item, index) in moreList" :key="index" class="item op-m-r-lg" @click="toDetail(item)">
            <sl-image-custom :src="item.png" height="200rpx" width="250rpx"></sl-image-custom>
            <view class="op-m-20">
              <view class="title">{{ item.specsInfo }}</view>
            </view>
          </view>
          <view class="no-data" v-if="!moreList.length && loading === 'loading'">
            <u-loading-icon text="加载中" textSize="14"></u-loading-icon>
          </view>
          <view class="no-data" v-if="!moreList.length && loading === 'success'">暂无数据</view>
        </view>
      </view>
    </scroll-view>
    <!-- 底部分享区 -->
    <ShareFooter v-if="caseDetail" :shareData="shareData" :list="[]" @download="toDownload" @share="onShare"></ShareFooter>
  </view>
</template>
<script>
import ShareFooter from '@/root-components/share-footer'
export default {
  components: {
    ShareFooter
  },
  data() {
    return {
      scrollHeight: '100vh',
      caseDetail: null,
      moreList: [],
      query: {},
      loading: ''
    }
  },
  computed: {
    imageList() {
      const arr = []
      if (this.caseDetail) {
        const { png, wallCenterLine, insideTheWall, withoutDimensionLine } = this.caseDetail
        png && arr.push(png)
        wallCenterLine && arr.push(wallCenterLine)
        insideTheWall && arr.push(insideTheWall)
        withoutDimensionLine && arr.push(withoutDimensionLine)
      }
      return arr
    },
    shareData() {
      const params = {
        communityId: this.caseDetail?.communityId,
        title: this.caseDetail?.name,
        image: this.caseDetail?.png,
        keyword: this.caseDetail?.commName,
        name: this.caseDetail?.name,
        precise: '1',
        shareType: 'house-case',
        planId: this.caseDetail?.planId,
        fromFindpageToModule: 'house-case'
      }
      this.query.areaId && (params.areaId = this.query.areaId)
      return params
    }
  },
  methods: {
    toMore() {
      console.log('this.query===')
      console.log(this.query)
      const params = {
        ...this.query,
        planId: this.caseDetail?.planId
      }

      this.$jumpTo({
        name: 'house-case-list',
        params
      })
    },
    async getMoreList() {
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getByCommunityQuery', {
        ...this.query,
        pageNo: 1,
        pageSize: 99
      })
      this.loading = 'success'
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.moreList = data.records
    },
    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#scrollView')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.Top}px)`
    },
    handleAllImageVideo() {
      this.$storage.setItem('downloadIV', this.imageList)
      this.$storage.setItem('downloadIVMpCodeUrl', '')
    },
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {}
      })
    },
    toDetail(item) {
      const params = {
        communityId: item.communityId,
        keyword: item.commName
      }
      this.query.areaId && (params.areaId = this.query.areaId)
      // 存详情信息
      this.$storage.setItem('houseCaseDetail', item)
      this.$jumpTo({
        name: 'house-case-details',
        params
      })
    },
    onShare() {},
    async swiperClick(index) {
      const _imageList = this.$deepClone(this?.imageList || [])
      const currentItem = _imageList[index]
      if (['windows', 'mac'].includes(uni.getSystemInfoSync().platform)) {
        const data = {
          path: currentItem,
          list: _imageList
        }
        uni.setStorageSync('previewImages', data)
        this.$jumpTo({
          name: 'preview-image',
          query: {
            remove: 'no'
          }
        })
      } else {
        uni.previewImage({
          current: currentItem,
          urls: _imageList
        })
      }
    }
  },
  async onLoad(query) {
    this.query = query
    this.caseDetail = await this.$storage.getItem('houseCaseDetail')
    // 获取更多楼盘
    this.getMoreList()
    this.getScrollHeight()
  }
}
</script>
<style lang="scss" scoped>
.house-case-details {
  .house-info {
    padding: 40rpx;
    .info-title {
      font-weight: 600;
      font-size: 42rpx;
      color: #333333;
    }
    .info-label {
      font-size: 28rpx;
      color: #666666;
    }
    .info-value {
      font-size: 28rpx;
      color: #333333;
      margin-left: 30rpx;
    }
  }
  .house-more {
    padding: 40rpx;
    .more-title {
      font-weight: 600;
      font-size: 34rpx;
      color: #333333;
    }
    .more-tag {
      font-size: 24rpx;
      color: #666666;
    }
    .more-list {
      overflow-y: auto;
      .title {
        font-size: 28rpx;
        color: #333333;
      }
      .item {
        border-radius: 20rpx;
        border: 2rpx solid #e8ebf2;
        margin-right: 20rpx;
      }
    }
  }
}

.no-data {
  width: 100%;
  height: 100rpx;
  line-height: 100rpx;
  padding-top: 24rpx;
  text-align: center;
  color: #666666;
  font-size: 26rpx;
}
</style>

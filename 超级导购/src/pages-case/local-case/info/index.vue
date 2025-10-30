<template>
  <view class="sale-tool-info">
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff"></sl-menu-button-left-area>

    <view scroll-y v-if="detail">
      <!-- 轮播区域start -->
      <view class="op-m-b-lg">
        <u-swiper
          v-if="previewImages.banner.length"
          :list="previewImages.banner"
          @change="(e) => (currentNum = e.current)"
          @click="bannerClick"
          height="265"
          mode="number"
          radius="0"
          indicatorStyle="right: 20px"
        >
          <view slot="indicator" class="indicator-num">
            <text class="indicator-num__text">{{ currentNum + 1 }}/{{ previewImages.banner.length }}</text>
          </view>
        </u-swiper>
      </view>

      <!-- 案例名称相关 -->
      <view class="container">
        <view class="case-name">{{ detail.caseName }}</view>
        <!-- <view class="case-user-info op-flex op-flex-y-center">
          <u-avatar class="case-user-info-avatar" size="32" :src=""></u-avatar>
          <text class="case-user-info-name">张三</text>
          <text class="case-user-info-market">S000044-测试商场</text>
        </view> -->
        <view class="op-case-info-behavior">
          <view class="op-case-info-behavior-item">
            <u-icon
              :label="`浏览 ${handleCount(detail.viewNum)}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#435c9f"
              name="eye"
              color="#435c9f"
              size="15"
            ></u-icon>
          </view>
          <view class="op-case-info-behavior-item">
            <u-icon
              :label="`收藏 ${handleCount(detail.collectNum)}`"
              labelPos="right"
              labelSize="24rpx"
              labelColor="#435c9f"
              name="heart"
              color="#435c9f"
              size="15"
              :customStyle="{
                paddingTop: '1rpx'
              }"
            ></u-icon>
          </view>
        </view>
      </view>

      <!-- 拓展信息 -->
      <view class="container" v-if="caseExpandInfoCOList.length">
        <view class="expand-content op-flex op-flex-wrap op-flex-between">
          <template v-for="(item, index) in caseExpandInfoCOList">
            <view :key="index" class="expand-item op-flex" v-if="item.name.trim() !== '小区地址'">
              <view class="expand-name">{{ item.name.trim() }}：</view>
              <view class="expand-value op-nowrap">{{ item.value.trim() }}</view>
            </view>
          </template>
        </view>
      </view>

      <!-- 案例介绍  -->
      <view class="container" v-if="detail.remark">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">案例介绍</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-desc">
            {{ detail.remark }}
          </view>
        </view>
      </view>
      <!-- 品牌宣传 -->
      <view class="container" v-if="detail.promotionImages && detail.promotionImages.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">品牌宣传</span>
          </view>
          <u-line color="#dfdfdf" />
          <view
            class="case-space-image"
            v-for="(imageItem, imageIndex) in detail.promotionImages"
            :key="imageIndex"
            @click="previewImagesClick(imageItem)"
          >
            <image style="width: 100%; display: block; height: auto" :src="handlePath(imageItem.path)" mode="widthFix" />
          </view>
        </view>
      </view>

      <!-- 户型图 -->
      <view class="container" v-if="detail.houseTypeImageList.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">户型图</span>
          </view>
          <u-line color="#dfdfdf" />
          <view
            class="case-space-image"
            v-for="(imageItem, imageIndex) in detail.houseTypeImageList"
            :key="imageIndex"
            @click="previewImagesClick(imageItem)"
          >
            <image style="width: 100%; display: block; height: auto" :src="handlePath(imageItem.path)" mode="widthFix" />
          </view>
        </view>
      </view>

      <!-- 彩平图 -->
      <view class="container" v-if="detail.colorFlatChartImageList.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">彩平图</span>
          </view>
          <u-line color="#dfdfdf" />
          <view
            class="case-space-image"
            v-for="(colorImg, colorImgIndex) in detail.colorFlatChartImageList"
            :key="colorImgIndex"
            @click="previewImagesClick(colorImg)"
          >
            <image style="width: 100%; display: block; height: auto" :src="handlePath(colorImg.path)" mode="widthFix" />
          </view>
        </view>
      </view>

      <!-- 案例空间 -->
      <view class="container" v-if="detail.localCaseSpaceCmdList.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">案例空间</span>
          </view>
          <u-line color="#dfdfdf" />
          <view v-for="(spaceItem, spaceIndex) in detail.localCaseSpaceCmdList" :key="spaceIndex">
            <template v-if="spaceItem.spaceImgList.length > 0 || spaceItem.remark">
              <view class="case-space-name">{{ spaceItem.caseName }}</view>
              <view
                class="case-space-image"
                v-for="(imageItem, imageIndex) in spaceItem.spaceImgList"
                :key="imageIndex"
                @click="previewImagesClick(imageItem)"
              >
                <image style="width: 100%; display: block; height: auto" :src="handlePath(imageItem.path)" mode="widthFix" />
              </view>
              <view v-if="spaceItem.remark" class="op-m-y-base op-font-sm op-color-999">{{ spaceItem.remark }}</view>
            </template>
          </view>
        </view>
      </view>

      <!-- 实景图 -->
      <view class="container" v-if="detail.realImageList.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">实景图</span>
          </view>
          <u-line color="#dfdfdf" />
          <view
            class="case-space-image"
            v-for="(imageItem, imageIndex) in detail.realImageList"
            :key="imageIndex"
            @click="previewImagesClick(imageItem)"
          >
            <image style="width: 100%; display: block; height: auto" :src="handlePath(imageItem.path)" mode="widthFix" />
          </view>
        </view>
      </view>

      <!-- 相关标签 -->
      <!-- <view class="container" v-if="detail.localFlagVoList.length">
        <view class="part">
          <view class="part-title">
            <span class="part-title-text">相关标签</span>
          </view>
          <u-line color="#dfdfdf" />
          <view class="part-label op-flex-xy-center op-flex-wrap op-flex-between">
            <view class="part-label-item" v-for="item in relevantTagsSplice" :key="item.flagName">
              <view class="part-label-item-text">{{ item.flagName }}</view>
            </view>
            <view class="part-label-item" v-for="otherItem in relevantTagsSplice.length % 4" :key="otherItem"></view>
          </view>
          <view
            v-if="!relevantTagsMore && detail.localFlagVoList.length > 12"
            class="part-more op-flex-x-center"
            @click="relevantTagsMore = true"
          >
            <u-icon
              label="查看更多标签"
              labelPos="left"
              labelSize="24rpx"
              labelColor="#435c9f"
              name="arrow-right"
              color="#435c9f"
              size="15"
            ></u-icon>
          </view>
        </view>
      </view> -->

      <!-- 当创建人是本人时可以进行修改和删除 -->
      <!-- <view v-if="userInfo && userInfo.id === detail.creatorId" class="op-p-x-lg op-p-b-lg op-flex">
        <view class="op-flex-1 op-m-r-lg">
          <u-button type="error" @click="handleDelete">删除</u-button>
        </view>
        <view class="op-flex-1">
          <u-button type="primary" @click="$jumpTo({ name: 'local-case-edit', params: { id: detail.id } })">修改</u-button>
        </view>
      </view> -->
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { Toast, Confirm } from '@/utils/dialog'
import { IMAGE_SUFFIX } from '@/utils/_var'
import { handlePath, asyncdDelay, isString, removeURLParameter, handleCount } from '@/utils/tools'

export default {
  data() {
    return {
      query: {},
      operationType: null, // 操作类型
      searchType: null, // 筛选类型
      currentNum: 0,

      detail: null, // 案例详情数据
      relevantTagsMore: false, // 查看更多相关标签
      relatedCaseList: [], // 猜你喜欢

      // 图片预览Lists 当前实际预览的图片、可能是所有图片或者banner图片
      previewImages: {
        type: 'banners',
        banners: [], // 案例轮播 改版后只有图片 没有视频 // 封面图及每个空间的第一张
        // videos: [],
        allPictures: [] // 存所有户型图、空间图、实景图
      },

      shareFooterList: ['CUSTOMER-FAVORITE', 'COLLECT'],
      // 用户行为状态
      behaviorStatus: {
        PRAISE: false, // 点赞
        COLLECT: false, // 收藏
        'CUSTOMER-FAVORITE': false // 标记客户喜欢
      }
    }
  },
  computed: {
    ...mapGetters(['favoriteJustAdded']),
    // 720全景图地址
    url720() {
      return this.detail?.panoramaUrl
    },
    // 拓展信息
    caseExpandInfoCOList() {
      return this?.detail?.caseExpandInfoCOList || []
    },
    // 相关标签切割处理
    relevantTagsSplice() {
      const length = this.relevantTagsMore ? this.detail?.localFlagVoList?.length : 12
      const relevantTags = this.$deepClone(this.detail?.localFlagVoList || [])
      return relevantTags.splice(0, length)
    },
    // 分享带的参数。
    shareData() {
      return {
        shareType: 'localcase',
        id: this.detail?.id,
        title: this.detail?.caseName,
        image: handlePath(this.detail?.coverImg)
      }
    },
    fullPreviewImages() {
      return this.previewImages[this.previewImages.type]
    },
    // 是否预览模式
    isPreview() {
      return this.operationType && this.operationType === 'preview'
    }
  },
  methods: {
    handlePath,
    handleCount,
    handleDelete() {
      const id = this.detail.id
      if (!id) {
        return Toast(`参数错误`)
      }
      Confirm({
        title: '警告',
        content: '确定删除你的案例？',
        confirm: async () => {
          const { status } = await this.$http('case/localCaseDelete', { id })
          if (status) {
            Toast(`删除成功`, () => {
              uni.$emit('localCaseRefresh')
              this.$back(2)
            })
          } else {
            Toast(`删除失败`)
          }
        }
      })
    },
    // 获取案例详情数据
    async getDetail(id, caseDetail) {
      try {
        if (!caseDetail) {
          const { status, data, message } = await this.$http('case/localCaseDetail', { id })
          if (!status) {
            Toast(message || '详情获取失败')
            return
          }
          this.detail = data
        } else {
          this.detail = caseDetail
        }
        if (this?.detail?.caseName) {
          uni.setNavigationBarTitle({
            title: this.detail.caseName
          })
        }

        this.behaviorStatus.COLLECT = !!this.detail.hasCollected
        this.behaviorStatus.PRAISE = !!this.detail.hasPraised
        this.behaviorStatus['CUSTOMER-FAVORITE'] = this.favoriteJustAdded.some(
          (x) => x.shareType === 'localcase' && x.id === this.detail.id
        )

        // 将空间中非图片的内容过滤掉。
        if (this.detail.createResource === 1) {
          this.detail.localCaseSpaceCmdList = this.detail.localCaseSpaceCmdList.map((x) => {
            return {
              ...x,
              caseName: '', // 老数据用文件名做为空间名
              spaceImgList: x.spaceImgList.filter((y) => {
                const tmp = y.path ? y.path.split('.') : []
                return tmp.length && IMAGE_SUFFIX.includes(tmp[tmp.length - 1].toUpperCase())
              })
            }
          })
        }

        // 图片处理
        const spaceImgList = Array.prototype.concat.apply(
          [],
          this.detail.localCaseSpaceCmdList.map((x) => x.spaceImgList)
        )
        // 取所有图片放入容器
        this.previewImages.allPictures = []
          .concat(
            this.detail.houseTypeImageList,
            this.detail.colorFlatChartImageList,
            spaceImgList,
            this.detail.realImageList,
            this.detail.promotionImages
          )
          .filter(Boolean)
          .map((x) => handlePath(isString(x) ? x : x.path || x.src || x.url))
        //  轮播：封面+每个空间第一张。
        this.previewImages.banner = Array.prototype.concat
          .apply(
            [this.detail.coverImg],
            this.detail.localCaseSpaceCmdList.map((x) => x.spaceImgList.slice(0, 1))
          )
          .filter(Boolean)
          .map((x) => handlePath(isString(x) ? x : x.path || x.src || x.url))
      } catch (error) {
        console.error('getDetail', error)
      }
    },

    // 获取相关案例列表
    async getRelatedCaseList() {
      // 将相关标签随机排序并截取前面4个数据 查询相关案例
      const relevantTags = this.$u
        .deepClone(this.detail?.localFlagVoList)
        .filter((x) => !!x.flagType)
        .map((x) => ({ groupCode: x.flagType, code: x.id }))
        .filter((x) => ['fengge', 'mianji', 'huxing', 'kongjian'].includes(x.groupCode))
      console.log('relevantTags', relevantTags)
      const params = {
        caseTags: relevantTags,
        searchType: this.searchType,
        pageSize: 20,
        pageNo: 1
      }
      const { status, data } = await this.$http('case/getLocalCasePage', params)
      if (!status) {
        return
      }
      this.relatedCaseList = (data.records || []).filter((x) => x.id !== this.detail.id)
    },
    // 查看更多案例
    viewMoreCase() {
      // 计算出案例列表正确的路径 确保点击更多案例时能返回到案例列表
      const pages = getCurrentPages()
      let caseListIndex = 0
      pages.forEach((item, index) => {
        if (item.route === 'pages-case/local-case/index') {
          caseListIndex = index + 1
        }
      })
      // {groupCode: "fengge", code: "xinzhongshi"}
      if (caseListIndex) {
        this.$back(pages.length - caseListIndex)
      } else if (caseListIndex === 0) {
        this.$jumpTo({ name: 'local-case' })
      }
    },
    // 跳转到720全景图
    to720Page() {
      if (!this.url720) {
        Toast('当前案例没有720全景图～')
        return
      }
      let url720 = this.url720 + (this.url720.includes('?') ? '&' : '?') + 'from=oppein'
      if (url720.includes('jiajutech.com')) {
        url720 = url720 + '&hideDesigner=1'
      }
      this.$jumpTo({
        name: 'case-h5-720',
        params: {
          page: `${encodeURIComponent(url720)}`,
          showHeader: 'yes',
          title: this?.detail?.caseName || '案例',
          opCollectId: 'sale-tool-page-h5-720quanjingtu'
        }
      })
      return
    },
    behaviorStatusChange({ type, value }) {
      if (type === 'CUSTOMER-FAVORITE') {
        if (value === true) {
          this.$store.commit('addFavorite', this.shareData)
        } else {
          this.$store.commit('removeFavoriteByIdAndType', {
            ids: [this.detail?.id],
            shareType: 'localcase'
          })
        }
      }
    },
    // 点击图片进行预览
    async bannerClick(index) {
      this.previewImages.type = 'banner'
      const path = this.previewImages.banner[index]
      if (!path) {
        console.error('path不存在')
        return
      }
      // 传入当前图片路径，首张显示
      await asyncdDelay(100)
      const _fullPreviewImages = this.fullPreviewImages.reduce((prev, next) => {
        prev.push(removeURLParameter(next))
        return prev
      }, [])
      uni.previewImage({
        current: removeURLParameter(this.handlePath(path)),
        urls: _fullPreviewImages
      })
      // const data = {
      //   path: this.handlePath(path),
      //   list: this.fullPreviewImages
      // }
      // uni.setStorageSync('previewImages', data)
      // this.$jumpTo({
      //   name: 'preview-image'
      // })
    },
    // 点击图片进行预览
    async previewImagesClick(item) {
      this.previewImages.type = 'allPictures'
      const path = item.path || item.src || item.url
      if (!path) {
        console.error('path不存在')
        return
      }
      const _fullPreviewImages = this.fullPreviewImages.reduce((prev, next) => {
        prev.push(removeURLParameter(next))
        return prev
      }, [])
      uni.previewImage({
        current: removeURLParameter(this.handlePath(path)),
        urls: _fullPreviewImages
      })
      // const data = {
      //   path: this.handlePath(path),
      //   list: this.fullPreviewImages
      // }
      // uni.setStorageSync('previewImages', data)
      // this.$jumpTo({
      //   name: 'preview-image'
      // })
    }
  },
  async onLoad(query) {
    this.query = query
    this.id = query.id
    this.operationType = query?.operationType
    this.searchType = query?.searchType || '3'

    this.detail = null
    if (this.isPreview) {
      const caseDetail = this.$storage.getItem('localPreviceData')
      await this.getDetail(null, caseDetail)
    } else {
      await this.getDetail(query.id)
      // await this.getDetailTags()
      // 更多案例 为了演示 先隐藏掉
      this.getRelatedCaseList()
    }
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
uni-page-wrapper {
  height: 100% !important;
  position: absolute !important;
}
</style>
<style lang="scss" scoped>
.sale-tool-info {
  .indicator {
    @include flex(row);
    justify-content: center;

    &__dot {
      height: 6px;
      width: 6px;
      border-radius: 100px;
      background-color: rgba(255, 255, 255, 0.35);
      margin: 0 5px;
      transition: background-color 0.3s;

      &--active {
        background-color: #ffffff;
      }
    }
  }

  .indicator-num {
    padding: 2px 0;
    background-color: rgba(0, 0, 0, 0.35);
    border-radius: 100px;
    width: 35px;
    @include flex;
    justify-content: center;

    &__text {
      color: #ffffff;
      font-size: 12px;
    }
  }
  .container {
    background: #f1f3f5;
    padding: 0 24rpx 24rpx;
  }
  .sticky-container {
    background-color: #ffffff;
    padding-bottom: 12rpx;
    margin-bottom: 24rpx;
    z-index: 10;
    &.fixed {
      position: fixed;
      left: 0;
      right: 0;
    }
  }
  .case-name {
    font-size: 36rpx;
    font-weight: 600;
    margin-bottom: 16rpx;
  }
  .case-user-info {
    &-avatar {
      width: 32rpx;
      height: 32rpx;
    }
    &-name,
    &-market {
      display: inline-block;
      font-size: 24rpx;
      font-weight: 400;
      height: 32rpx;
      line-height: 32rpx;
      vertical-align: top;
    }
    &-name {
      color: #8b572a;
      height: 32rpx;
      margin-left: 12rpx;
    }
    &-market {
      color: #666666;
      margin-left: 16rpx;
    }
  }
  .case-space-name {
    font-size: 28rpx;
    font-weight: 600;
    padding: 20rpx 0;
    text-align: center;
  }
  .case-space-image {
    padding: 6rpx;
    margin-bottom: 6rpx;
    image {
      border-radius: 10rpx;
    }
  }
  // 拓展信息
  .expand-content {
    background-color: #e2e8ff;
    padding: 24rpx;
    border-radius: 12rpx;
  }
  .expand-item {
    width: calc(50%);
    margin-top: 12rpx;
    &:nth-child(1) {
      margin-top: 0;
    }
    &:nth-child(2) {
      margin-top: 0;
    }
  }
  .expand-name,
  .expand-value {
    color: #4367ff;
    font-size: 14px;
    font-weight: 400;
  }
  .expand-value {
    flex: 1;
  }
  .op-case-info-behavior {
    display: flex;
    font-size: 24rpx;
    font-weight: 400;
    color: #333333;
    margin-top: 10rpx;
    &-item {
      min-width: 150rpx;
      margin-right: 10rpx;
      /deep/ .u-icon {
        margin-right: 8rpx;
      }
    }
  }
  .area-swiper {
    height: 140rpx;
    padding: 10rpx 0;
    /deep/ .uni-swiper-dots {
      top: 30rpx;
    }
    /deep/ .uni-swiper-dot {
      height: 6rpx;
      width: 24rpx;
      border-radius: 6rpx;
      margin-right: 4rpx;
      &-active {
        color: #4367ff;
        background-color: #4367ff;
      }
    }
  }
  .area-list {
    width: 100%;
    &-item {
      width: 25%;
      height: 120rpx;
      margin-right: 10rpx;
      overflow: hidden;
      box-sizing: border-box;
      &.active {
        border: 1rpx solid #4367ff;
      }
      &:last-child {
        margin-right: 0;
      }
      img {
        display: block;
        max-width: 100%;
        max-height: 100%;
      }
    }
  }
  .part {
    padding: 24rpx;
    border-radius: 12rpx;
    background: #fff;
    line-height: 1.5;
    &-title {
      text-align: center;
      padding-bottom: 20rpx;
      position: relative;
      &-text {
        font-size: 36rpx;
        position: relative;
        z-index: 2;
        &::after {
          content: '';
          background-color: #ffe3be;
          width: 100%;
          height: 12rpx;
          position: absolute;
          bottom: 8rpx;
          left: 0;
          right: 0;
          z-index: -1;
        }
      }
      &-more {
        display: flex;
        align-items: center;
        position: absolute;
        right: 0;
        top: 10rpx;
        font-size: 28rpx;
        font-weight: 400;
        color: #666;
      }
    }
    &-desc {
      padding: 24rpx 0;
      color: #333;
      font-size: 28rpx;
      font-weight: 400;
    }
    &-other {
      padding-top: 24rpx;
      &-item {
        width: 100%;
        padding-right: 12rpx !important;
        padding-bottom: 50rpx !important;
        &:nth-child(2n) {
          padding-right: 0 !important;
          padding-left: 12rpx !important;
        }
      }
      &-title {
        padding-top: 18rpx;
      }
    }
    &-craft {
      padding-top: 24rpx;
      &-item {
        &-label {
          margin-right: 12rpx;
        }
        &-value {
          flex: 1;
          flex-grow: 1;
          &-sub {
            display: inline-block;
            margin: 8rpx;
            padding: 6rpx 12rpx;
            border-radius: 8rpx;
            font-size: 24rpx;
            font-weight: 400;
            background: #e2e8ff;
            color: #4367ff;
          }
        }
      }
    }
    &-more {
      padding-top: 24rpx;
      text-align: center;
      color: #999999;
      font-weight: 400;
      font-size: 24rpx;
      /deep/ .u-icon {
        margin-left: 10rpx;
      }
    }
    &-label {
      padding-top: 24rpx;
      &-item {
        width: calc(25% - 12rpx);
        box-sizing: border-box;
        &-text {
          font-size: 24rpx;
          padding: 6rpx 8rpx;
          box-sizing: border-box;
          margin: 6rpx 0;
          font-weight: 400;
          color: #666;
          vertical-align: middle;
          background-color: #f1f3f5;
          border-radius: 8rpx;
          white-space: nowrap;
          text-overflow: ellipsis;
          overflow: hidden;
          text-align: center;
        }
      }
    }
    img {
      width: 100%;
    }
  }
  &-foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    padding-left: 24rpx;
    padding-right: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 24rpx;
    color: #333333;
    white-space: nowrap;
    z-index: 3;
    &-menu {
      width: 33.33%;
      text-align: center;
      padding: 36rpx 0;
      &.active {
        /deep/ .u-icon__icon {
          color: #4367ff;
          font-size: 24rpx;
          margin-right: 10rpx;
        }
      }
    }
    /deep/ .u-icon__icon {
      color: #444444;
      font-size: 24rpx;
      margin-right: 10rpx;
    }
  }
  .full-view-btn {
    position: fixed;
    right: $uni-spacing-row-lg;
    bottom: 250rpx;

    .icon-panel {
      position: absolute;
      width: 100rpx;
      height: 100rpx;
      right: 0;
      bottom: 0;
      border-radius: 100%;
      background-color: #4378ff;
      color: #ffffff;
      font-size: 16rpx;
      line-height: 22rpx;
      transition: all 0.2s;
    }
  }
}
</style>

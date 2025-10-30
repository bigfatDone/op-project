<template>
  <view class="safe-padding-bottom detail-content" :style="styleConfig">
    <sl-menu-button-left-area :placeholder="false" showBack roundBack backColor="#fff"></sl-menu-button-left-area>

    <view class="banner">
      <swiper :autoplay="autoplay" :current="currentNum" :style="{ height: swiperHeight + 'px' }" @change="swiperChange">
        <swiper-item v-for="(item, index) in caseBannerList" :key="index">
          <view>
            <view v-if="item.type === 'VIDEO'">
              <sl-video
                videoWidth="750rpx"
                :videoHeight="swiperHeight + 'px'"
                :isShow="true"
                :src="handlePath(item.url)"
                :key="index"
                @play="autoplay = false"
                @pause="autoplay = true"
              ></sl-video>
            </view>
            <view v-else>
              <sl-image-custom :src="handlePath(item.url)" width="100%" :height="swiperHeight"></sl-image-custom>
            </view>
          </view>
        </swiper-item>
      </swiper>
      <view class="banner-type op-flex-x-center" v-if="isShowBannerItem">
        <view
          :class="{ active: bannerActive === caseFilesTypes.VIDEO.type }"
          v-if="caseFilesTypes.VIDEO.children.length"
          class="op-flex-1 banner-type-item"
          @click="bannerTypeChange(caseFilesTypes.VIDEO)"
        >
          {{ caseFilesTypes.VIDEO.name }}
        </view>
        <view
          :class="{ active: bannerActive === caseFilesTypes.IMAGE.type }"
          v-if="caseFilesTypes.IMAGE.children.length"
          class="op-flex-1 banner-type-item"
          @click="bannerTypeChange(caseFilesTypes.IMAGE)"
        >
          {{ caseFilesTypes.IMAGE.name }}
        </view>
      </view>
      <view class="indicator-num">
        <text class="indicator-num__text">{{ currentNum + 1 }}/{{ caseBannerList.length }}</text>
      </view>
    </view>
    <div class="title-panel">
      <div class="product-title">{{ detail.title || detail.name }}</div>
    </div>
    <view class="op-copy" v-if="copyRole">
      <u-button type="primary" shape="circle" size="small" @click="$copyText(detail.id)">复制ID</u-button>
    </view>
    <div class="content-panel op-flex op-flex-y-center op-flex-between" v-if="codeInfo">
      <div class="label">编码</div>
      <div class="code">{{ codeInfo.label }}</div>
    </div>

    <div class="content-panel" v-if="extendInfo && extendInfo.instraction">
      <div class="title">属性说明</div>
      <div class="line"></div>
      <text class="desc">{{ extendInfo.instraction }}</text>
    </div>
    <div class="content-panel" v-if="extendInfo && extendInfo.sellingPoint">
      <div class="title">产品卖点</div>
      <div class="line"></div>
      <text class="desc">{{ extendInfo.sellingPoint }}</text>
    </div>
    <div class="content-panel" v-if="extendInfo && extendInfo.productGuide && extendInfo.productGuide.length > 0">
      <div class="title">产品指引</div>
      <div class="line"></div>

      <sl-image-custom
        v-for="(item, pindex) in extendInfo.productGuide"
        :key="pindex"
        width="654rpx"
        mode="widthFix"
        :src="handlePath(item.path)"
      ></sl-image-custom>
    </div>

    <!-- 素材文章猜你喜欢 -->
    <MaterialMore
      v-if="params.categoryId"
      :categoryId="params.categoryId"
      :articleId="params.articleId"
      :title="materialExist ? '猜你喜欢' : '内容已下架，猜你喜欢'"
    ></MaterialMore>

    <!-- 底部分享区占位 -->
    <view v-if="detail.id && materialExist" class="safe-padding-bottom" style="height: 100rpx"></view>

    <!-- 底部按钮 -->
    <NoShareFooter
      :biType="biType"
      v-if="detail.id && materialExist"
      :businessId="detail.id"
      :categoryId="detail.categoryId"
      :businessName="detail.name"
      :businessType="detail.source"
      v-model="behaviorStatus"
    ></NoShareFooter>
  </view>
</template>
<script>
import { handlePath, judgeRole } from '@/utils/tools.js'
import { mapGetters } from 'vuex'
import { ACCESS_TOKEN } from '@/utils/_var'
import { Confirm } from '@/utils/dialog'
import { toLoginPage, jumpTo } from '@/utils/uniapi.js'

import NoShareFooter from './components/no-share-footer.vue'
import MaterialMore from '@/root-components/material-more'

export default {
  components: { NoShareFooter, MaterialMore },
  data() {
    return {
      params: {
        articleId: '',
        categoryId: ''
      },
      // 素材详情
      detail: {},
      extendInfo: null,
      codeInfo: null,
      // 用户行为状态
      behaviorStatus: {
        // 点赞
        PRAISE: false,
        // 收藏
        COLLECT: false
      },
      showDownload: false,
      biType: '',
      // 素材文章是否存在
      materialExist: true,

      autoplay: true,
      currentNum: 0,
      bannerActive: 'IMAGE',
      // 案例轮播类型[图片、视频、720]
      caseFilesTypes: {
        VIDEO: { name: '视频', type: 'VIDEO', children: [] },
        IMAGE: { name: '图片', type: 'IMAGE', children: [] }
      },
      showTopBtn: false,
      scrollHeight: 0,
      styleConfig: '',
      sourceData: {}
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo']),
    // 轮播图高度
    swiperHeight() {
      let windowWidth = 0
      uni.getSystemInfo({
        success: (res) => {
          windowWidth = res.windowWidth
        }
      })
      return windowWidth * 0.75
    },
    // 是否展示轮播指示器 存在两种数据类型时才展示
    isShowBannerItem() {
      const image = +!!this.caseFilesTypes.IMAGE.children.length
      const video = +!!this.caseFilesTypes.VIDEO.children.length
      return image + video >= 2
    },
    // 当前案例轮播数据[VR、图片、视频]
    caseBannerList() {
      const video = []
      const image = []
      Object.keys(this.caseFilesTypes).forEach((item) => {
        this.caseFilesTypes[item].children.forEach((items) => {
          if (item === 'VIDEO') {
            video.push({
              type: this.caseFilesTypes[item].type,
              url: items.url || items.ossKey
            })
          }
          if (item === 'IMAGE') {
            image.push({
              type: this.caseFilesTypes[item].type,
              url: items.url || items.ossKey
            })
          }
        })
      })
      if (video.length) {
        // eslint-disable-next-line vue/no-side-effects-in-computed-properties
        this.bannerActive = 'VIDEO'
      }
      return [...video, ...image]
    },
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    },
    // 是否存在复制ID权限
    copyRole() {
      return judgeRole('SALE-TOOL-GROUP-COPY')
    }
  },
  methods: {
    handlePath(path = '', process) {
      return handlePath(path, process, true)
    },
    swiperChange(e) {
      this.currentNum = e.detail.current
      this.bannerActive = this.caseBannerList[this.currentNum]['type']
    },
    async getInfo() {
      if (!this.$storage.getItem(ACCESS_TOKEN)) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: async () => {
            try {
              toLoginPage(true)
            } catch (error) {
              console.error('handleToDetail', error)
            }
          }
        })
        return
      }

      const { status, data } = await this.$http('material/materialArticleDetail', this.params)
      if (!status) {
        return
      }
      this.detail = data || {}
      this.detail.viewNum += 1
      this.materialExist = !!data?.exist
      // 底部操作栏是否已点赞、已收藏
      this.behaviorStatus.COLLECT = !!this.detail.hasCollected
      this.behaviorStatus.PRAISE = !!this.detail.hasPraised

      this.caseFilesTypes.IMAGE.children = data.bannerFileList || []
      this.caseFilesTypes.VIDEO.children = data.videoFileList || []
      console.log('extendInfo', JSON.parse(data.extendInfo))
      this.extendInfo = JSON.parse(data.extendInfo)
      this.codeInfo = JSON.parse(this.extendInfo.codeId)
    }
  },
  // 监听页面滚动
  onPageScroll(e) {
    const that = this
    if (!this.scrollHeight) {
      const doms = uni.createSelectorQuery().selectAll('.detail-content')
      doms
        .fields(
          {
            rect: true,
            size: true
          },
          function (res) {
            that.scrollHeight = res.length ? res[0]?.height : 0
          }
        )
        .exec()
    }
    if (this.scrollHeight && parseInt(this.scrollHeight / 2 - this.systemInfo.windowHeight) < parseInt(e.scrollTop)) {
      this.showTopBtn = true
    }
  },

  onLoad(query) {
    const obj = wx.getEnterOptionsSync()
    this.sourceData = obj
    this.params = {
      articleId: query.articleId,
      categoryId: query.categoryId
    }

    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    this.biType = query.biType || ''
    this.getInfo()
  },
  onUnload() {
    if (this.$storage.getItem(ACCESS_TOKEN)) {
      if ([1107, 1014].includes(this.sourceData.scene)) {
        let routeName = ''
        if (this.sourceData.query) {
          if (this.sourceData.query.businessType === 'HAO_WU') {
            // 产品
            jumpTo({ name: 'good-things' })
          } else {
            // 装修话题
            routeName = 'material-home'
            this.$jumpTo({
              name: routeName,
              type: 'redirectTo'
            })
          }
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.banner {
  position: relative;
  &-panorama {
    &-content {
      width: 150rpx;
      height: 150rpx;
      background-color: rgba($color: #000, $alpha: 0.5);
      border-radius: 6rpx;
      padding: 12rpx;
      opacity: 0.8;
    }
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    margin: auto;
  }
  &-empty {
    height: 265px;
    background-color: #f1f3f5;
  }
  &-type {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 20rpx;
    background: rgba($color: #e2e8ff, $alpha: 0.5);
    text-align: center;
    line-height: 42rpx;
    border-radius: 42rpx;
    .banner-type-item {
      width: 100rpx;
      font-size: 24rpx;
      font-weight: 400;
      &.active {
        color: #fff;
        background: #4367ff;
        border-radius: 42rpx;
      }
    }
  }
}
.indicator-num {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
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
.title-panel {
  // background-color: #fff;
  padding: 24rpx 44rpx;
  .product-title {
    line-height: 56rpx;
    color: #333;
    font-size: 40rpx;
    font-weight: 600;
  }
}
.content-panel {
  // height: 112px;
  background: #ffffff;
  border-radius: 12rpx;
  padding: 36rpx 24rpx;
  margin: 0 24rpx 16rpx;
  color: #333333;
  .label {
    line-height: 40rpx;
    font-family: PingFangSC-SNaNpxibold;
    font-weight: 600;
    font-size: 28rpx;
  }
  .code {
    line-height: 46rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
  }
  .title {
    line-height: 48rpx;
    font-family: PingFangSC-SNaNpxibold;
    font-weight: 600;
    font-size: 34rpx;
    margin-bottom: 16rpx;
  }
  .line {
    height: 1rpx;
    background-color: #e9e9e9;
    margin-right: -24rpx;
    margin-bottom: 24rpx;
  }
  .desc {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    line-height: 46rpx;
  }
}
</style>

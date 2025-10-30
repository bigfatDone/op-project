<template>
  <view :class="[styles.marginX ? 'op-p-x-lg' : '']" :style="{ 'padding-top': title && titleModel === 'style1' ? '14rpx' : 0 }">
    <view class="package-swiper">
      <view class="op-relative" v-if="title">
        <view class="left-title-1" v-if="titleModel === 'style1'">
          <text class="title">{{ title }}</text>
          <image class="logo" :src="zuoshangjiao"></image>
        </view>
        <view
          class="left-title-2"
          v-if="titleModel === 'style2'"
          :style="{ 'border-radius': styles.radius ? '16rpx' : '0', overflow: 'hidden' }"
        >
          <text class="title">{{ title }}</text>
        </view>
      </view>
      <view v-if="swiperList.length">
        <UniSwiperDot
          :current="currentIndex"
          :info="swiperList"
          mode="round"
          :dots-styles="dotsStyles"
          field="content"
          :style="{
            width: '100%',
            height: swiperHeight ? swiperHeight + 'rpx' : '422rpx',
            'border-radius': styles.radius ? '16rpx' : '0',
            overflow: 'hidden'
          }"
        >
          <swiper
            :style="{
              width: '100%',
              height: swiperHeight ? swiperHeight + 'rpx' : '422rpx',
              'border-radius': styles.radius ? '16rpx' : '0',
              overflow: 'hidden'
            }"
            class="swiper-box"
            :current="currentIndex"
            @change="handleChange"
            :autoplay="autoplay"
            :circular="attrs.loop"
            :interval="3000"
          >
            <swiper-item v-for="(item, index) in swiperList" :key="index" @click="handleClick(index)">
              <view class="swiper-item">
                <view
                  class="item-video op-flex-xy-center"
                  v-if="isVideo(item.url)"
                  :style="{ 'border-radius': styles.radius ? '16rpx' : '0' }"
                >
                  <video
                    objectFit="contain"
                    :controls="true"
                    :show-mute-btn="true"
                    :autoplay="false"
                    :enable-play-gesture="true"
                    :custom-cache="false"
                    loop
                    muted
                    :src="item.url"
                    :style="{
                      width: '100%',
                      height: swiperHeight ? swiperHeight + 'rpx' : '422rpx'
                    }"
                    @play="handlePlay(index)"
                    @pause="handlPause(index)"
                  ></video>
                </view>
                <sl-image-custom
                  v-else
                  class="op-flex-1"
                  width="100%"
                  :mode="itemHeight ? '' : 'widthFix'"
                  :height="itemHeight ? itemHeight + 'rpx' : ''"
                  :isPreview="false"
                  :src="handlePath(item.url, 800)"
                  :radius="styles.radius ? '16rpx' : title.value && titleModel === 'style1' ? '16rpx 0 0' : '0'"
                ></sl-image-custom>
              </view>
            </swiper-item>
          </swiper>
        </UniSwiperDot>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, isVideo, jumpToFindPage } from '@/utils/tools'

import UniSwiperDot from '@dcloudio/uni-ui/lib/uni-swiper-dot/uni-swiper-dot.vue'

export default {
  name: 'PackageSwiper',
  components: { UniSwiperDot },
  props: {
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    },
    styles: {
      type: Object,
      default: () => {
        return {}
      }
    },
    list: {
      type: Array,
      default: () => []
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    },
    itemHeight: {
      type: [String, Number],
      default: ''
    }
  },
  data() {
    return {
      zuoshangjiao: handlePath('/MTDS/sale-tool-frontend/images/findpage/zuoshangjiao.png', 300, true),
      currentIndex: 0,
      timer: false,
      dotsStyles: {
        backgroundColor: '#FFF',
        border: '#FFF',
        selectedBackgroundColor: '#FFF',
        selectedBorder: '1px #FFF solid'
      },
      autoplay: false
    }
  },
  computed: {
    title() {
      return this.setting?.title || ''
    },
    titleModel() {
      return this.setting?.model || ''
    },
    swiperList() {
      const swiperList = this.list.reduce((prev, next) => {
        const ossKey = next.image[0]?.ossKey || ''
        if (ossKey) {
          prev.push({
            ...next,
            url: this.handlePath(ossKey, 800)
          })
        }
        return prev
      }, [])
      return swiperList
    },
    swiperHeight() {
      let itemHeight = this.itemHeight
      if (itemHeight && this.title && this.titleModel === 'style1') {
        itemHeight = itemHeight - 14
      }
      return itemHeight
    }
  },
  mounted() {
    this.autoplay = !!this.attrs?.autoplay
  },
  methods: {
    handlePath,
    isVideo,
    handleClick(index) {
      const curItem = this.swiperList[index] || {}
      jumpToFindPage(curItem)
      // const curCoverImg = removeURLParameter(this.handlePath(curItem.url))
      // const router = curItem?.jump?.router?.[env.appid] || {}
      // const params = router?.query || {}
      // const navigateType = router?.navigateType || 'navigateTo'
      // if (!router?.path) {
      //   uni.previewImage({
      //     current: curCoverImg,
      //     urls: [curCoverImg]
      //   })
      //   return
      // }
      // if (navigateType === 'switchTab') {
      //   uni.switchTab({
      //     url: router.path
      //   })
      //   return
      // }
      // this.$jumpTo({ url: router.path, params, type: navigateType })
    },
    handleChange(e) {
      if (this.currentIndex === e.detail.current) {
        return
      }
      if (this.timer) {
        clearTimeout(this.timer)
      }
      this.timer = setTimeout(() => {
        this.currentIndex = e.detail.current
      })
    },
    handlePlay() {
      this.autoplay = false
    },
    handlPause() {
      this.autoplay = !!this.attrs?.autoplay
    }
  }
}
</script>

<style lang="scss" scoped>
.left-title-1 {
  position: absolute;
  left: 0;
  top: -14rpx;
  z-index: 10;
  width: 230rpx;
  height: 84rpx;
  padding: 10rpx 24rpx;
  .title {
    color: #fff;
    font-size: 32rpx;
    font-weight: 600;
    text-shadow: 0 2rpx 4rpx #00000080;
  }
  .logo {
    width: 230rpx;
    height: 84rpx;
    position: absolute;
    left: 0;
    top: 0;
    z-index: -1;
  }
}
.left-title-2 {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 10;
  height: 120rpx;
  background-image: linear-gradient(180deg, #000000 0%, #00000000 86%);
  padding: 24rpx;
  box-sizing: border-box;
  .title {
    color: #fff;
    font-size: 32rpx;
    font-weight: 500;
  }
}
.item-video {
  width: 100%;
  height: 100%;
  background: #d8d8d8;
  overflow: hidden;
}
</style>

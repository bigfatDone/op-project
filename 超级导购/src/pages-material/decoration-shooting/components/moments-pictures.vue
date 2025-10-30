<template>
  <div class="moments-pictures">
    <div class="type-0 op-m-b-lg op-flex" v-if="useType === 0">
      <div class="movic-panel op-m-r-lg">
        <div class="movic-box">
          <div class="movic">
            <sl-video
              videoWidth="702rpx"
              videoHeight="460rpx"
              isPreview
              :src="movic"
              :poster="handlePathV2(coverImage)"
              :previewVideos="[movic]"
              height="460rpx"
              width="702rpx"
              iconColor="#fff"
              size="120rpx"
            ></sl-video>
          </div>
        </div>
      </div>
      <div class="pictures op-flex-1">
        <div class="img-box" :class="{ 'op-m-b-lg': index === 0 }" v-for="(item, index) in list.slice(0, 2)" :key="index">
          <image mode="aspectFill" :src="item" @click="previewImagesOpen(index)" />
        </div>
        <div class="more-box" v-if="list.length > 2" @click="previewImagesOpen(1)">
          <div class="more op-flex op-flex-xy-center">
            <span>+{{ list.length - 2 }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="type-1 op-m-b-lg" v-else-if="useType === 1">
      <image mode="widthFix" :src="list[0]" @click="previewImagesOpen(0)" />
    </div>
    <div class="type-2 op-flex op-flex-wrap" v-else-if="useType === 2">
      <div class="item" v-for="(item, index) in list" :key="index">
        <div class="img-box">
          <image mode="aspectFill" :src="item" @click="previewImagesOpen(index)" />
        </div>
      </div>
    </div>
    <div class="type-3 op-flex op-flex-wrap" v-else-if="useType === 3">
      <div class="item" v-for="(item, index) in list.slice(0, 9)" :key="index">
        <div class="img-box">
          <image mode="aspectFill" :src="item" @click="previewImagesOpen(index)" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import { handlePath, btnCollector, removeURLParameter, handlePathV2 } from '@/utils/tools'
import { IMAGE_SUFFIX } from '@/utils/_var'

export default {
  props: {
    // 传入 Array<String>
    previewImages: {
      type: Array,
      default: () => []
    },
    biType: {
      type: String,
      default: ''
    },
    coverImage: {
      type: String,
      default: ''
    }
  },
  computed: {
    movic() {
      if (!this.previewImages || this.previewImages.length === 0) {
        return ''
      }
      const first = this.previewImages[0]
      const isMovic = !IMAGE_SUFFIX.some((suffix) => first.ossKey.toUpperCase().includes(suffix))
      return isMovic ? handlePath(first.ossKey) : ''
    },
    // 预览图处理
    list() {
      const list = this.previewImages.map((item) => handlePath(item.ossKey, 750))
      return this.movic ? list.slice(1) : list
    },
    // 使用的显示方式
    useType() {
      if (!this.previewImages || this.previewImages.length === 0) {
        return -1
      } else if (this.movic) {
        return 0
      } else if (this.previewImages.length >= 5 || this.previewImages.length === 3) {
        return 3
      } else if (this.previewImages.length % 2 === 0) {
        return 2
      } else {
        return 1
      }
    }
  },
  methods: {
    handlePath,
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    previewImagesOpen(index) {
      btnCollector(`sale-tool-${this.biType}-click`)
      const tmp = this.previewImages.reduce((prev, next) => {
        prev.push(removeURLParameter(handlePath(next.ossKey)))
        return prev
      }, [])
      const list = this.movic ? tmp.slice(1) : tmp
      uni.previewImage({
        current: removeURLParameter(list[index]),
        urls: list
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.moments-pictures {
  .movic {
    background: #000;
  }
  .type-0 {
    .movic-panel {
      width: 702rpx;
    }
    .pictures {
      position: relative;
    }
    .more-box {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 100%;
      height: 100%;
      // padding-bottom: 100%;
      overflow: hidden;
      background-color: rbga(0, 0, 0, 0.3);
      .more {
        width: 100%;
        height: 100%;
        position: absolute;
        font-size: 48rpx;
        color: #fff;
      }
    }
  }
  .type-1 image {
    // width: 460rpx;
    width: calc((100% - 48rpx) / 3);
    height: 214rpx;
    // width: 100%;
    display: block;
    object-fit: cover;
  }
  .item {
    margin-right: 24rpx;
    margin-bottom: 24rpx;
  }
  .type-2 .item {
    // width: calc((100% - 24rpx) / 2);
    width: calc((100% - 48rpx) / 3);
    height: 214rpx;
    &:nth-child(2n) {
      margin-right: 0;
    }
  }
  .type-3 .item {
    width: calc((100% - 48rpx) / 3);
    height: 214rpx;
    &:nth-child(3n) {
      margin-right: 0;
    }
  }
  .movic-box,
  .img-box {
    width: 100%;
    height: 100%;
    position: relative;
    // padding-bottom: 100%;
    overflow: hidden;
    border-radius: 10rpx;
  }
  .movic-box .movic,
  .img-box image {
    width: 100%;
    height: 100%;
  }
}
</style>

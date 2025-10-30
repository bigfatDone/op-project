<template>
  <view class="ai-drawing-page">
    <sl-navbar type="dark" :showSearchBtn="false" :customStyle="{ bgColor: '#010D25' }"></sl-navbar>
    <view class="ai-drawing-top-bg" :style="containerTopStyle"></view>

    <view class="ai-drawing-container">
      <!-- 顶部标题区 -->
      <view class="ai-drawing-header">
        <view class="ai-drawing-title slogan">专业灵活，你的AI设计助手</view>
        <view class="ai-drawing-subtitle">上传一张照片，即刻获得多张专业级家居效果图，享受全新AI设计体验。</view>
      </view>

      <!-- 选择场景提示 -->
      <view class="ai-drawing-tip-wrapper">
        <view class="ai-drawing-tip">请选择设计场景</view>
        <view class="ai-drawing-tip-bg"></view>
      </view>

      <!-- 场景选择卡片区 -->

      <view class="swiper-wrapper">
        <swiper
          :indicator-dots="false"
          :autoplay="false"
          :circular="true"
          :interval="5000"
          :duration="500"
          :current="currentIndex"
          previous-margin="120rpx"
          next-margin="120rpx"
          bindchange="swiperChange"
          @change="handleChange"
        >
          <block v-for="(item, index) in moduleList" :key="index">
            <swiper-item>
              <view :class="['swiper-item', currentIndex == index ? 'swiper-item-active' : '']" @click="handleClick(item)">
                <image class="cover-image" :src="handlePath(item.cover)" mode="scaleToFill" />
                <image v-if="currentIndex == index" class="cover-image-active" :src="handlePath(coverActiveImage)" mode="scaleToFill" />
              </view>
            </swiper-item>
          </block>
        </swiper>
      </view>
    </view>

    <view class="ai-drawing-myworks-container op-flex-xy-center" :style="containerBottomStyle">
      <div style="position: relative">
        <!-- 按钮背景图片 -->
        <sl-image-custom
          width="624rpx"
          height="99rpx"
          mode="aspectFill"
          src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/index/button-list-bg.png"
          bgColor="transparent"
        ></sl-image-custom>
        <div class="btn-list op-flex">
          <!-- 悬浮我的作品按钮 -->
          <view class="op-flex-1" @click="goToMyWorks"></view>
          <!-- ai编辑 -->
          <view class="op-flex-1 op-m-l-50" @click="goToAiEdit"></view>
        </div>
      </div>
    </view>
    <AiEditUploadPopup ref="aiEditUploadPopupRef" @submit="aiEditUploadPopupSubmit"></AiEditUploadPopup>

    <div class="mask-pointer" v-if="guidance === 'yes' && guidanceMaskShow" @click="guidanceMaskShow = false">
      <sl-image-custom
        src="/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing/guidance/1.png"
        width="553rpx"
        height="331rpx"
        bgColor="transparent"
        mode="aspectFit"
      ></sl-image-custom>
    </div>
  </view>
</template>

<script>
import AiEditUploadPopup from './components/ai-edit-upload-popup.vue'
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business-two/ai-drawing`
export default {
  components: {
    AiEditUploadPopup
  },
  data() {
    return {
      guidance: '',
      guidanceMaskShow: true,
      currentIndex: 0,
      coverActiveImage: `${imageOssPath}/select-bg.png`,
      aiEditType: '',
      moduleList: [
        {
          title: '毛坯出图',
          drawType: 'draw_blank',
          cover: `${imageOssPath}/index/maopichutu.png?t=1`
        },
        {
          title: '旧房改造',
          drawType: 'draw_past_house',
          cover: `${imageOssPath}/index/jiufanggaizao.png?t=1`
        },
        {
          title: '精装布置',
          drawType: 'draw_hardcover',
          cover: `${imageOssPath}/index/jingzhuangbuzhi.png?t=1`
        },
        {
          title: '墙体出图',
          drawType: 'draw_wall',
          cover: `${imageOssPath}/index/qiangtichutu.png?t=1`
        },
        {
          title: 'AI换搭',
          drawType: 'ai-replace',
          cover: `${imageOssPath}/index/ai-replace.gif?t=1`
        }
      ]
    }
  },
  computed: {
    containerTopStyle() {
      const bgImage = `${imageOssPath}/index/top-bg.jpg`
      return `
        background: url('${bgImage}') no-repeat center;
        background-size: 100% 100%;
      `
    },
    containerBottomStyle() {
      const bgImage = `${imageOssPath}/index/bottom-bg.jpg`
      return `
        background: url('${bgImage}') no-repeat center;
        background-size: 100% 100%;
      `
    },
    drawingBtnStyle() {
      const bgImage = `${imageOssPath}/index/works.png`
      return `
        background: url('${bgImage}') no-repeat center;
        background-size: 100% 100%;
      `
    }
  },
  methods: {
    handlePath,
    handleChange(event) {
      this.currentIndex = event.detail.current
    },
    handleClick(item) {
      if (item.drawType === 'ai-replace') {
        this.aiEditType = 'ai-replace'
        this.$refs.aiEditUploadPopupRef.show()
        return
      }
      this.$jumpTo({
        name: 'ai-drawing-generate',
        params: {
          guidance: this.guidance,
          title: item.title,
          drawType: item.drawType
        }
      })
    },
    goToMyWorks() {
      this.$jumpTo({ name: 'ai-drawing-works-list' })
    },
    goToAiEdit() {
      this.aiEditType = 'ai-beautify'
      this.$refs.aiEditUploadPopupRef.show()
    },
    aiEditUploadPopupSubmit(e) {
      switch (this.aiEditType) {
        case 'ai-replace':
          this.$jumpTo({
            name: 'ai-drawing-works-replace',
            params: {
              saveShareType: 'alone_share',
              aiDrawSchemeId: '',
              image: e
            }
          })
          break
        case 'ai-beautify':
          this.$jumpTo({
            name: 'ai-drawing-works-beautify',
            params: {
              image: e,
              prototypeImage: e,
              aiDrawSchemeId: '',
              itemId: '',
              saveShareType: 'alone_share'
            }
          })
          break
        default:
      }
    }
  },
  onLoad(options) {
    console.log('ai-draw-mask-page options', options)
    this.guidance = options?.guidance || ''
  }
}
</script>

<style lang="scss" scoped>
.ai-drawing-page {
  padding-bottom: 213rpx;
  background: #020610;
  position: relative;
}

.ai-drawing-container {
  position: relative;
}

.ai-drawing-top-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 315rpx;
}

.ai-drawing-header {
  padding: 50rpx 36rpx 0 50rpx;
  text-align: center;
}
.ai-drawing-title {
  color: #fff;
  font-size: 50rpx;
  font-weight: bold;
  margin-bottom: 36rpx;
  letter-spacing: 2rpx;
}
.slogan {
  background: linear-gradient(
    270deg,
    hsla(234.9, 94.6%, 71%, 0.88) 0,
    hsla(197.8, 100%, 65.7%, 0.7) 5%,
    hsla(0, 0%, 100%, 0.95) 10%,
    hsla(0, 0%, 100%, 0.95) 90%,
    hsla(197.8, 100%, 65.7%, 0.7) 95%,
    hsla(234.9, 94.6%, 71%, 0.88)
  );
  background-clip: text;
  background-size: 200% 100%;
  -webkit-text-fill-color: transparent;
  animation: masked-animation-s3S05T 5s linear infinite;
  @keyframes masked-animation-s3S05T {
    from {
      background-position: 0 0;
    }
    to {
      background-position: -100% 0;
    }
  }
}

.ai-drawing-subtitle {
  color: rgba(255, 255, 255, 0.7);
  font-size: 24rpx;
  line-height: 36rpx;
  margin: 0 12rpx;
}

.ai-drawing-tip-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  margin: 24rpx 0;
  .ai-drawing-tip {
    color: #ffffff;
    font-weight: 600;
    font-size: 28rpx;
    text-align: center;
    width: 196rpx;
    height: 40rpx;
    line-height: 40rpx;
    position: relative;
    z-index: 1;
  }
  .ai-drawing-tip-bg {
    position: absolute;
    width: 192rpx;
    height: 16rpx;
    background: #ffffff;
    background-image: linear-gradient(-85deg, #210075 0%, #00ab9b 100%);
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
  }
}

.ai-drawing-card-title {
  color: #fff;
  font-size: 32rpx;
  font-weight: 600;
  text-align: center;
  margin: 24rpx 0 0 0;
}
.ai-drawing-card-desc {
  color: #b8c6d9;
  font-size: 24rpx;
  text-align: center;
  margin: 12rpx 0 24rpx 0;
}

.ai-drawing-myworks-container {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 213rpx;
  .btn-list {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    top: 0;
  }
}
.swiper-wrapper {
  flex: 1;
  width: 750rpx;
  margin: 0 auto;
  swiper {
    width: 750rpx;
    height: 920rpx;
    .swiper-item {
      height: 920rpx;
      display: flex;
      align-items: center;
      position: relative;
      padding: 12rpx 36rpx;
      &.swiper-item-active .cover-image {
        width: 492rpx;
        height: 896rpx;
        // background-image: linear-gradient(0deg, transparent, transparent), linear-gradient(0deg, #273b4f, #0da8ee);
      }
      .cover-image-active {
        position: absolute;
        top: 2rpx;
        left: 18rpx;
        width: 480rpx;
        height: 930rpx;
      }
      image {
        width: 432rpx;
        height: 848rpx;
        box-sizing: border-box;
        border-radius: 24rpx;
        transition: all 0.2s;
      }
    }
  }
}
.mask-pointer {
  position: fixed;
  top: 230rpx;
  right: 0;
  z-index: 99999;
}
</style>

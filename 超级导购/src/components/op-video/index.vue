<template>
  <view style="font-size: 0">
    <template v-if="isShow">
      <video
        class="u-swiper__wrapper__item__wrapper__video"
        :src="handleUrl(src)"
        :autoplay="autoplay"
        :loop="loop"
        :muted="muted"
        :controls="controls"
        :style="videoStyle"
        :objectFit="objectFit"
        @play="$emit('play')"
        @pause="$emit('pause')"
        :enable-play-gesture="true"
      ></video>
    </template>
    <template v-else>
      <view class="video-poster" :style="[viewStyle]" :class="className" @click="onClick">
        <image :src="poster" class="poster-img" mode="aspectFit"></image>
        <view class="icon-bofang">
          <sl-icon name="bofang" :size="size" :color="iconColor"></sl-icon>
        </view>
      </view>
    </template>
  </view>
</template>
<script>
import env from '@/utils/env'
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    // 是否直接显示视频
    isShow: {
      type: Boolean,
      default: false
    },
    // 图片地址
    src: {
      type: String,
      default: ''
    },
    // 容器宽度，单位任意
    width: {
      type: [String, Number],
      default: '300rpx'
    },
    // 容器高度，单位任意
    height: {
      type: [String, Number],
      default: '225rpx'
    },
    videoWidth: {
      type: [String, Number],
      default: '600rpx'
    },
    videoHeight: {
      type: [String, Number],
      default: '450rpx'
    },
    // 图标大小,单位任意
    size: {
      type: [String, Number],
      default: '50rpx'
    },
    iconColor: {
      type: String,
      default: ''
    },
    // 圆角，单位任意
    radius: {
      type: [String, Number],
      default: 0
    },
    // 是否自动播放
    autoplay: {
      type: Boolean,
      default: false
    },
    // 是否循环播放
    loop: {
      type: Boolean,
      default: false
    },
    // 是否静音播放
    muted: {
      type: Boolean,
      default: false
    },
    // 是否显示默认播放控件（播放/暂停按钮、播放进度、时间）
    controls: {
      type: Boolean,
      default: true
    },
    className: {
      type: String,
      default: ''
    },
    ossProcess: {
      type: String,
      default: 'x-oss-process=video/snapshot,t_1000,f_jpg,w_0,h_0,m_fast'
    },
    poster: {
      type: String,
      default: ''
    },
    previewVideos: {
      type: Array,
      default: () => []
    },
    isPreview: {
      type: Boolean,
      default: false
    },
    objectFit: {
      type: String,
      default: ''
    }
  },
  data() {
    return {}
  },
  computed: {
    viewStyle() {
      return {
        height: this.height,
        width: this.width,
        lineHeight: this.height,
        textAlign: 'center',
        border: '1rpx solid #efefef',
        boxSizing: 'border-box',
        borderRadius: this.$u.addUnit(this.radius)
      }
    },
    videoStyle() {
      return objectToStyle({
        width: this.videoWidth,
        height: this.videoHeight,
        borderRadius: this.$u.addUnit(this.radius)
      })
    }
  },
  methods: {
    // 点击图标进行预览
    onClick() {
      if (!this.isPreview) {
        return
      }
      let current = 0
      let list = this.previewVideos.map((item, index) => {
        if (this.src.includes(item)) {
          current = index
        }
        return {
          url: this.handleUrl(item),
          type: 'video'
        }
      })
      if (!this.previewVideos.length) {
        list = [
          {
            url: this.handleUrl(this.src),
            type: 'video'
          }
        ]
      }
      uni.previewMedia({
        current: current,
        sources: list
      })
    },
    // 处理图片路径
    handleUrl(path = '') {
      if (!path) {
        return ''
      }
      const handleSrc = (url) => {
        if (!url) {
          return ''
        }
        return url.substr(0, 4).toLowerCase() === 'http' ? url : `${env.ossUrl}/${url}`
      }
      path = handleSrc(path)
      if (!this.isOssUrl) {
        return path
      }
      return path.includes('?') ? `${path}&${this.ossProcess}` : `${path}?${this.ossProcess}`
    }
  }
}
</script>
<style lang="scss" scoped>
.video-poster {
  position: relative;
  overflow: hidden;
  .poster-img {
    width: 100%;
    height: 100%;
  }
  .icon-bofang {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    display: flex;
    align-items: center;
  }
}
</style>

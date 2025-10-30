<template>
  <view class="op-image-custom op-flex op-flex-xy-center" :style="imageStyle">
    <image
      v-if="src && (!showError || (showError && !isError))"
      @load="loadImg($event)"
      @error="errImg"
      @click="onClickImage"
      :show-menu-by-longpress="showMenuByLongpress"
      :src="currentImageSrc"
      :mode="mode"
      :lazy-load="lazyLoad"
      :style="imageStyle"
    />
    <view v-if="showLoading && loading" class="op-image-custom__loading">
      <slot name="loading">
        <SlLoading v-if="showLoading" v-model="loading" scale="0.6"></SlLoading>
      </slot>
    </view>
    <view v-if="showError && isError && !loading" class="op-image-custom__error op-flex-xy-center" :style="errorImageStyle">
      <image
        :src="handlePath(defaultImage)"
        mode="widthFix"
        :style="imageStyle"
        style="transform: scale(0.7); background: transparent !important"
      />
    </view>
  </view>
</template>
<script>
import { objectToStyle, handlePath, handleWatermark, removeURLParameter, isImage } from '@/utils/tools.js'
import { uniRequestPromise } from '@/utils/uniapi'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

import SlLoading from '@/components/op-loading'

export default {
  components: { SlLoading },
  props: {
    isPreview: {
      type: Boolean,
      default: false
    },
    previewImages: {
      type: Array,
      default: () => []
    },
    // 图片地址
    src: {
      type: [String, Object],
      default: ''
    },
    // 是否OSS路径
    isOss: {
      type: Boolean,
      default: true
    },
    // Oss压缩配置
    ossProcess: {
      type: String,
      default: ''
    },
    // 裁剪模式
    mode: {
      type: String,
      default: 'aspectFill'
    },
    // 宽度，单位任意
    width: {
      type: [String, Number],
      default: ''
    },
    // 高度，单位任意
    height: {
      type: [String, Number],
      default: ''
    },
    // 圆角，单位任意
    radius: {
      type: [String, Number],
      default: 0
    },
    // 是否懒加载，微信小程序、App、百度小程序、字节跳动小程序
    lazyLoad: {
      type: Boolean,
      default: true
    },
    // 是否显示加载错误的图标或者自定义的slot
    showError: {
      type: Boolean,
      default: true
    },
    // 错误的图标，或者小图片
    errorIcon: {
      type: String,
      default: 'error-circle'
    },
    // 是否显示加载中的图标或者自定义的slot
    showLoading: {
      type: Boolean,
      default: true
    },
    // 加载中的图标，或者小图片
    loadingIcon: {
      type: String,
      default: 'photo'
    },
    // 过渡时间，单位ms
    duration: {
      type: [String, Number],
      default: 500
    },
    // 背景颜色，用于深色页面加载图片时，为了和背景色融合
    bgColor: {
      type: String,
      default: '#f9f9f9'
    },
    // 是否启用背景色
    setBgColor: {
      type: Boolean,
      default: true
    },
    // 是否横屏（当前只有案例模块）
    landscape: {
      type: Boolean,
      default: false
    },
    // 所属营销线
    marketClassify: {
      type: String,
      default: ''
    },
    // 是否展示水印
    watermark: {
      type: Boolean,
      default: false
    },
    // 水印图片
    watermarkImage: {
      type: String,
      default: ''
    },
    // 水印文字
    watermarkText: {
      type: String,
      default: '扫码看更多'
    },
    isOriginImage: {
      type: Boolean,
      default: false
    },
    // 开启长按图片显示识别微信小程序码菜单
    showMenuByLongpress: {
      type: Boolean,
      default: false
    },
    // 默认图片 加载不成功
    defaultImage: {
      type: String,
      default: DEFAULT_NO_DATA_IMAGE
    },
    // 默认图片不移除参数
    isNoRemoveParameter: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      // 加载错误修复后的图片路径
      errorImageSrc: '',
      // 图片是否加载错误，如果是，则显示错误占位图
      isError: false,
      // 加载错误尝试修正 修正一次 errorCorrection + 1
      errorCorrection: 0,
      // 初始化组件时，默认为加载中状态
      loading: true,
      // 不透明度，为了实现淡入淡出的效果
      opacity: 1,
      // 过渡时间，因为props的值无法修改，故需要一个中间值
      durationTime: this.duration,
      // 图片加载完成时，去掉背景颜色，因为如果是png图片，就会显示灰色的背景
      backgroundStyle: {},
      fullPreviewImages: []
    }
  },
  computed: {
    imageStyle() {
      const _imageStyle = {}
      this.setBgColor ? (_imageStyle.background = this.bgColor) : (_imageStyle.background = '')
      _imageStyle.borderRadius = this.$u.addUnit(this.radius)
      this.width && (_imageStyle.width = this.$u.addUnit(this.width))
      this.height && (_imageStyle.height = this.$u.addUnit(this.height))
      return objectToStyle(_imageStyle)
    },
    errorImageStyle() {
      const _imageStyle = {}
      this.width && (_imageStyle.width = this.$u.addUnit(this.width))
      this.height && (_imageStyle.height = this.$u.addUnit(this.height))
      return objectToStyle(_imageStyle)
    },
    currentImageSrc() {
      if (!this.isOss) {
        return this.src
      }
      return handlePath(this.errorImageSrc || this.src, this.ossProcess)
    }
  },
  mounted() {
    if (!this.src) {
      this.loading = false
      this.isError = true
      this.$emit('error')
    }
  },
  methods: {
    loadImg(event) {
      this.loading = false
      this.isError = false
      this.removeBgColor()
      this.$emit('load', event)
    },
    async errImg(error) {
      if (!this.isOss) {
        this.loading = false
        this.isError = true
        this.$emit('error', error)
        return
      }
      if (this.errorCorrection < 1) {
        const imageInfo = await uniRequestPromise({
          url: `${removeURLParameter(handlePath(this.src))}?x-oss-process=image/info`
        })
        if (!imageInfo) {
          this.errorCorrection += 1
          this.loading = false
          this.isError = true
          this.$emit('error', error)
          return
        }
        const _imageWidth = imageInfo?.ImageWidth?.value || 0
        const _imageHeight = imageInfo?.ImageHeight?.value || 0
        const _fileSize = imageInfo?.FileSize?.value || 0
        // https://help.aliyun.com/zh/oss/user-guide/resize-images-4?spm=a2c4g.11186623.0.0.6a316bd7KUAGlt#section-vt5-1qn-vdb
        // OSS图片压缩、添加水印处理不能超过以下条件
        this.errorCorrection += 1
        if (_imageWidth > 16384 || _imageHeight > 16384 || _fileSize > 20 * 1024 * 1024) {
          this.errorImageSrc = removeURLParameter(handlePath(this.src))
        }
        this.loading = false
      } else {
        this.loading = false
        this.isError = true
        this.$emit('error', error)
      }
    },
    // 移除图片的背景色
    removeBgColor() {
      // 淡入动画过渡完成后，将背景设置为透明色，否则png图片会看到灰色的背景
      this.backgroundStyle = {
        backgroundColor: 'transparent'
      }
    },
    getImagePath(item) {
      // url有只是域名的情况
      if (item?.url && isImage(item.url)) {
        return item.url
      }
      return item?.ossKey || item?.url || item
    },
    // 点击图片进行预览
    async onClickImage() {
      if (!this.isPreview) {
        return
      }

      // 显示原始图片 不需经过水印处理
      if (this.isOriginImage) {
        const _time = new Date().getTime()
        const _currentImageSrc = this.isNoRemoveParameter ? this.currentImageSrc : removeURLParameter(this.currentImageSrc) + `?t=${_time}`
        const _previewImages = this.previewImages.length ? this.previewImages : [_currentImageSrc]
        const _urls = this.isNoRemoveParameter ? _previewImages : _previewImages.map((item) => removeURLParameter(item) + `?t=${_time}`)
        uni.previewImage({
          current: _currentImageSrc,
          urls: _urls
        })
        return
      }

      const path = await handleWatermark({ path: this.src, watermarkImage: this.watermarkImage, text: this.watermarkText })
      if (!path) {
        return
      }

      this.fullPreviewImages = await Promise.all(
        (this.previewImages || []).map(async (item) => {
          const data = await handleWatermark({
            path: handlePath(this.getImagePath(item)),
            watermarkImage: this.watermarkImage,
            text: this.watermarkText
          })
          return data
        })
      )
      uni.previewImage({
        current: path,
        urls: this.fullPreviewImages.length ? this.fullPreviewImages : [path]
      })
    },
    // 处理图片路径
    handlePath
  }
}
</script>
<style lang="scss" scoped>
// image {
//   will-change: transform;
//   width: auto;
//   height: auto;
// }
.op-image-custom {
  position: relative;
  &__loading {
    position: absolute;
    top: 0px;
    left: 0px;
    width: 100%;
    height: 100%;
  }
}
</style>

<template>
  <view :style="{ height: height, width: width }" :class="className">
    <!-- uni-app下小程序不支持 v-bind="$attrs"-->
    <u-image
      v-if="src"
      :src="handlePath(src)"
      :mode="mode"
      :height="height"
      :width="width"
      :shape="shape"
      :radius="radius"
      :lazyLoad="lazyLoad"
      :showMenuByLongpress="showMenuByLongpress"
      :loadingIcon="loadingIcon"
      :errorIcon="errorIcon"
      :showLoading="showLoading"
      :showError="showError"
      :fade="fade"
      :webp="webp"
      :duration="duration"
      :bgColor="bgColor"
      @click="onClickImage"
    >
      <view slot="error" style="font-size: 24rpx">
        <u-icon :name="noPicture" :width="width" :height="height || width"></u-icon>
      </view>
    </u-image>
    <view v-else>
      <u-icon :name="noPicture" :width="width" :height="height || width"></u-icon>
    </view>
    <sl-preview-image ref="previewImage" :opacity="opacity" :circular="true" :reduction="true" :imgs="fullPreviewImages"></sl-preview-image>
  </view>
</template>
<script>
/**
 * op-image 图片展示组件 本组件基于[uview](u-image)二次开发
 * @description 本组件一般用于图片展示模块。
 * @property {Boolean} isPreview 是否需要点击预览图片 默认为 false
 * @property {Boolean} previewImages 只接收图片路径数组，请处理好再传入来
 * @property {Boolean} isOssUrl 是否为阿里云链接
 * @property {String} process 默认值 516 图片展示分辨率 由于营销信息中心附件都存储在阿里云 配合阿里云 x-oss-process 根据场景优化图片分辨率
 * @property {String} src (必填)图片路径
 * @property {String} mode 裁剪模式 默认 aspectFill
 * @property {String, Number} width 宽度，单位任意 默认 '300'
 * @property {String, Number} height 高度，单位任意 默认 '225'
 * @property {String} shape 图片形状，circle-圆形，square-方形 默认 'square'
 * @property {String, Number} radius 圆角，单位任意 默认 0
 * @property {Boolean} lazyLoad 是否懒加载 默认 true
 * @property {Boolean} showMenuByLongpress 开启长按图片显示识别微信小程序码菜单 默认 true
 * @property {String} loadingIcon 加载中的图标，或者小图片 默认 'photo'
 * @property {String} errorIcon 加载失败的图标，或者小图片 默认 'error-circle'
 * @property {Boolean} showLoading 是否显示加载中的图标或者自定义的slot 默认 true
 * @property {Boolean} showError 是否显示加载错误的图标或者自定义的slot 默认 true
 * @property {Boolean} fade 是否需要淡入效果 默认 true
 * @property {Boolean} webp 只支持网络资源，只对微信小程序有效 默认 false
 * @property {String, Number} duration 过渡时间，单位ms 默认 500
 * @property {String} bgColor 背景颜色，用于深色页面加载图片时，为了和背景色融合 默认 '#f3f4f6'
 *
 * 其他参数请参考 https://v1.uviewui.com/components/image.html v-image组件
 */
import { removeURLParameter } from '@/utils/tools'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`
const noPicture = `${imageOssPath}/common/no-picture.png`

export default {
  props: {
    isPrivate: {
      type: Boolean,
      default: false
    },
    isPreview: {
      type: Boolean,
      default: false
    },
    previewImages: {
      type: Array,
      default: () => []
    },
    isOssUrl: {
      type: Boolean,
      default: true
    },
    process: {
      type: [String, Number],
      default: ''
    },
    // 图片地址
    src: {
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
      default: '300'
    },
    // 高度，单位任意
    height: {
      type: [String, Number],
      default: '225'
    },
    // 图片形状，circle-圆形，square-方形
    shape: {
      type: String,
      default: 'square'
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
    // 开启长按图片显示识别微信小程序码菜单
    showMenuByLongpress: {
      type: Boolean,
      default: true
    },
    // 加载中的图标，或者小图片
    loadingIcon: {
      type: String,
      default: 'photo'
    },
    // 加载失败的图标，或者小图片
    errorIcon: {
      type: String,
      default: noPicture
    },
    // 是否显示加载中的图标或者自定义的slot
    showLoading: {
      type: Boolean,
      default: true
    },
    // 是否显示加载错误的图标或者自定义的slot
    showError: {
      type: Boolean,
      default: true
    },
    // 是否需要淡入效果
    fade: {
      type: Boolean,
      default: true
    },
    // 只支持网络资源，只对微信小程序有效
    webp: {
      type: Boolean,
      default: false
    },
    // 过渡时间，单位ms
    duration: {
      type: [String, Number],
      default: 500
    },
    // 背景颜色，用于深色页面加载图片时，为了和背景色融合
    bgColor: {
      type: String,
      default: '#f3f4f6'
    },
    className: {
      type: String,
      default: ''
    },
    opacity: {
      type: Number,
      default: 1
    }
  },
  data() {
    return {
      multipleSlots: true, // 在组件定义时的选项中启用多slot支持
      noPicture: noPicture
    }
  },
  computed: {
    ossProcess() {
      return this.process ? `x-oss-process=image/resize,w_${this.process}` : ''
    },
    fullPreviewImages() {
      return this.previewImages.map((item) => {
        return this.removeURLParameterFun(this.handlePath(item))
      })
    }
  },
  methods: {
    removeURLParameterFun(path) {
      if (path.includes('Expires')) {
        return path
      }
      return removeURLParameter(path)
    },
    // 点击图片进行预览
    onClickImage() {
      if (!this.isPreview) {
        return
      }
      const path = this.src
      if (!path) {
        return
      }
      // 传入当前图片路径，首张显示
      // this.$refs.previewImage.open(this.handlePath(path))
      this.previewImagesOpen(this.removeURLParameterFun(path))
    },
    previewImagesOpen(path) {
      uni.previewImage({
        current: path,
        urls: this.fullPreviewImages
      })
      // const data = {
      //   path,
      //   list: this.fullPreviewImages
      // }
      // uni.setStorageSync('previewImages', data)
      // this.$jumpTo({
      //   name: 'preview-image'
      // })
    },
    // 处理图片路径
    handlePath(path = '') {
      if (!path) {
        return ''
      }
      if (path && this.isPrivate) {
        return path
      }
      const handleSrc = (url) => {
        if (!url) {
          return ''
        }
        return url.substr(0, 4).toLowerCase() === 'http' ? url : `${env.ossUrl}/${url}`
      }
      path = handleSrc(path)
      if (!this.isOssUrl || !this.ossProcess) {
        return path
      }
      return path.includes('?') ? `${path}&${this.ossProcess}` : `${path}?${this.ossProcess}`
    }
  }
}
</script>
<style lang="scss" scoped></style>

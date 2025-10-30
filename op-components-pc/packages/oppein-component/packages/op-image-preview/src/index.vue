<template>
  <div :id="id" class="op-image-preview">
    <slot></slot>
  </div>
</template>

<script>
import { dataFilter } from '@/filters/date'
import ViewerJs from 'viewerjs'
export default {
  name: 'OpImagePreview',
  props: {
    id: {
      type: String,
      default: 'preview'
    },
    options: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      viewer: null
    }
  },
  mounted() {
    this.init()
  },
  destroyed() {
    if (this.viewer) {
      this.viewer.destroy()
    }
  },
  methods: {
    init() {
      this.$nextTick(() => {
        const el = document.getElementById(this.id)
        const defaultOptions = {
          zIndex: 4000,
          inheritedAttributes: ['data-custom-title', 'data-location', 'data-upload-time', 'data-ignore'],
          // viewed生命周期，增加了自定义展示逻辑
          viewed(event) {
            const image = event.detail.image
            // 地址
            const location = image.getAttribute('data-location')
            // 上传时间
            const uploadTime = image.getAttribute('data-upload-time')
            // 自定义title
            const customTitle = image.getAttribute('data-custom-title')
            const defaultTitle = `${image.alt} (${image.naturalWidth} × ${image.naturalHeight})`
            let htmlText = `<p>${customTitle || defaultTitle}</p>`
            if (location) {
              htmlText += `<p>${location}</p>`
            }
            if (uploadTime) {
              const _time = dataFilter(Number(uploadTime), 'YYYY-MM-DD HH:mm')
              htmlText += `<p>${_time}</p>`
            }
            this.viewer.title.innerHTML = htmlText
          },
          // 过滤不预览的文件
          filter(image) {
            const ignore = image.getAttribute('data-ignore')
            return !ignore
          }
        }
        const options = Object.assign(defaultOptions, this.options)
        if (el) {
          if (this.viewer) {
            this.viewer.update()
          } else {
            this.viewer = new ViewerJs(el, options)
          }
        }
      })
    },
    show(index = 0) {
      // 处理内嵌子组件的时候，子组件还没渲染，此时viewerjs检测不到img元素
      this.update()
      this.viewer.view(index)
      this.viewer.show()
    },
    update() {
      if (this.viewer.images.length === 0) {
        this.viewer.update()
      }
    },
    forceUpdate() {
      this.viewer.update()
    }
  }
}
</script>

<style lang="postcss">
.viewer-title p {
  user-select: all;
  font-size: 14px;
}
.viewer-title p::selection {
  background-color: #fc9153;
}
</style>

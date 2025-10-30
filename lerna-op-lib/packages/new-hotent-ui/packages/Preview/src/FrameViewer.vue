<template>
  <div class="frame-container">
    <div class="frame-container__body">
      <loading v-if="loading" />
      <iframe
        v-else
        id="myNormframe"
        frameborder="0"
        scrolling="no"
        hspace="0"
        :src="dataSrc"
        class="frame-viewer__iframe"
        align="middle"
      ></iframe>
    </div>
  </div>
</template>

<script>
import Loading from './Loading.vue'
import watermark from './watermark'
import req from './req.js'

export default {
  name: 'FrameViewer',
  components: { Loading },
  props: {
    src: {
      type: String,
      default: null,
    },
    headers: {
      type: Object,
      default: () => {
        return {}
      },
    },
    watermark: {
      type: Boolean,
      default: false,
    },
    watermarkOptions: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  data() {
    return {
      dataSrc: null,
      loading: false,
    }
  },
  mounted() {
    this.post(this.src)
  },
  methods: {
    post(url) {
      this.loading = true
      req(url, null, {
        headers: this.headers,
        responseType: 'arraybuffer',
      })
        .then(response => {
          const type = response.headers['content-type']
          this.dataSrc = window.URL.createObjectURL(
            new Blob([response.data], { type: type })
          )
        })
        .catch(err => {
          this.$emit('preview-error', err)
        })
        .finally(() => {
          this.loading = false
          this.$nextTick(() => this.ready())
        })
    },
    ready() {
      const that = this
      const iframe = document.getElementById('myNormframe')
      if (!iframe) {
        return
      }
      if (iframe.attachEvent) {
        iframe.attachEvent('onload', function() {
          that.setFrameBody(this.contentWindow.document)
          that.watermarkRender()
        })
      } else {
        iframe.onload = function() {
          that.setFrameBody(this.contentWindow.document)
          that.watermarkRender()
        }
      }
    },
    setFrameBody(doc) {
      const frameBody = doc.querySelector('body')
      frameBody.style.display = 'flex'
      frameBody.style.alignItems = 'center'
      frameBody.style.justifyContent = 'center'
    },
    watermarkRender() {
      if (this.watermark) {
        watermark('.frame-container', this.watermarkOptions)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.frame-container {
  height: 100%;
  .frame-container__body {
    height: 100%;
  }

  .frame-viewer__iframe {
    width: 100%;
    height: 100%;
    border: 0;
  }
}
</style>

<template>
  <div class="pdf-container">
    <div class="pdf-container__body">
      <loading v-if="loading" />
      <iframe
        v-else
        id="myframe"
        frameborder="0"
        scrolling="no"
        hspace="0"
        :src="pdfSrc"
        class="pdf-viewer__iframe"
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
  name: 'PdfViewer',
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
      pdfSrc: '',
      loading: false,
    }
  },
  mounted() {
    this.post()
  },
  methods: {
    post() {
      req(this.src, null, {
        headers: this.headers,
        responseType: 'arraybuffer',
      })
        .then(resp => {
          this.pdfSrc =
            window.URL.createObjectURL(
              new Blob([resp.data], { type: 'application/pdf' })
            ) + '#toolbar=0'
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
      const iframe = document.getElementById('myframe')
      if (!iframe) {
        return
      }
      if (iframe.attachEvent) {
        iframe.attachEvent('onload', function() {
          that.watermarkRender()
        })
      } else {
        iframe.onload = function() {
          that.watermarkRender()
        }
      }
    },
    watermarkRender() {
      if (this.watermark) {
        watermark('.pdf-container', this.watermarkOptions)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.pdf-container {
  height: 100%;
  .pdf-container__body {
    height: 100%;
  }

  .pdf-viewer__iframe {
    width: 100%;
    height: 100%;
    border: 0;
  }
}
</style>

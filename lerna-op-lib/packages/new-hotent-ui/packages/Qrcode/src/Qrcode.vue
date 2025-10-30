<template>
  <div :style="containerStyle">
    <canvas v-show="showCode" ref="htQrcode" class="qr-canvas"></canvas>
    <el-skeleton v-if="!showCode" :rows="3" animated />
  </div>
</template>

<script>
export default {
  name: 'HtQrcode',
  props: {
    width: {
      type: Number,
      default: 130,
    },
    height: {
      type: Number,
      default: 130,
    },
    url: String,
  },
  data() {
    return {
      showCode: false,
      curUrl: null,
    }
  },
  computed: {
    containerStyle() {
      return {
        width: `${this.width}px`,
        height: `${this.height}px`,
        display: 'inline-block',
      }
    },
    urlVal() {
      return this.curUrl ? this.curUrl : this.url
    },
  },
  watch: {
    urlVal: {
      handler: function(newVal) {
        if (newVal) {
          this.$nextTick(() => this.initQrcode())
        }
      },
      immediate: true,
    },
  },
  mounted() {
    if (!this.url) {
      this.getQrcodeUrl()
    }
  },
  methods: {
    getQrcodeUrl() {
      // 未传入url时，调用外部方法获取url
      if (this.$requestConfig.getQrcodeUrl) {
        const result = this.$requestConfig.getQrcodeUrl()
        if (result) {
          if (result.constructor == Promise) {
            result.then(data => {
              this.curUrl = data
            })
          } else if (result.constructor == String) {
            this.curUrl = result
          }
        }
      }
    },
    initQrcode() {
      let noErr = true
      this.$qrcode.toCanvas(this.$refs.htQrcode, this.urlVal, function(error) {
        if (error) {
          noErr = false
          throw error
        }
      })
      this.showCode = noErr
    },
  },
}
</script>
<style lang="scss" scoped>
.qr-canvas {
  height: 100% !important;
  width: 100% !important;
}
</style>

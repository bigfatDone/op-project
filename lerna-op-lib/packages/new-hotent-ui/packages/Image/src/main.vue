<template>
  <img :src="src" :style="style" @click="imgClick" />
</template>
<script>
export default {
  name: 'HtImage',
  props: {
    isDisplay: {
      type: Boolean,
      default: true,
    },
    imgSrc: String,
    fileJson: String,
    imgHeight: Number,
    imgWidth: Number,
    openUrl: String,
    openType: String,
  },
  data() {
    return {
      src: '',
      style: {},
    }
  },
  created() {
    if (this.isDisplay) {
      if (this.fileJson && this.$requestConfig.download) {
        var json = JSON.parse(this.fileJson)
        // 全局附件下载方法
        this.$requestConfig.download(json[0].id).then(response => {
          this.src = window.URL.createObjectURL(new Blob([response]))
        })
      }
    } else {
      this.src = this.imgSrc
    }
    if (this.imgHeight > 0 && this.imgWidth > 0) {
      this.style = {
        height: this.imgHeight + 'px',
        width: this.imgWidth + 'px',
      }
    }
    if (this.openUrl) {
      this.style.cursor = 'pointer'
    }
  },
  methods: {
    imgClick() {
      if (this.openUrl) {
        window.open(this.openUrl, '_blank')
      }
    },
  },
}
</script>

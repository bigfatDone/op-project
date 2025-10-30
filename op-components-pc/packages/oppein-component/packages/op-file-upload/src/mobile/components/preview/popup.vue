<template>
  <div class="preview-popup">
    <van-popup v-model="show" position="right" @closed="closed">
      <div class="preview-popup__container">
        <div class="header" @click="show = false">
          <svg-icon icon-class="back" style="float: left; margin-top: 14px; margin-left: 6px"></svg-icon>
          {{ fileName }}
        </div>
        <template v-if="type === 'video'">
          <div class="showVideo">
            <video :src="`${url}`" controls="controls" controlsList="nodownload">您的浏览器不支持 video 标签。</video>
          </div>
        </template>
        <template v-else>
          <div class="iframe">
            <iframe :src="url" frameborder="0" height="100%" width="100%"></iframe>
          </div>
        </template>
      </div>
    </van-popup>
  </div>
</template>
<script>
import { Popup } from 'vant'
export default {
  name: 'PreviewPopup',
  components: {
    [Popup.name]: Popup
  },
  props: {
    url: {
      type: String,
      default: ''
    },
    fileName: {
      type: String,
      default: ''
    },
    type: {
      type: String,
      default: 'file'
    }
  },
  data() {
    return {
      show: true
    }
  },
  methods: {
    closed() {
      this.$emit('close')
    }
  }
}
</script>
<style lang="postcss" scope>
.preview-popup {
  &__container {
    position: relative;
    width: 100vw;
    height: 100vh;
    .header {
      position: absolute;
      top: 0;
      width: 100%;
      height: 46px;
      line-height: 46px;
      text-align: center;
      background-color: #fff;
    }
    .iframe {
      width: 100vw;
      padding-top: 46px;
      height: calc(100vh - 46px);
    }
    .showVideo video {
      margin-top: 50px;
      width: 100%;
      max-height: 80%;
    }
  }
}
</style>

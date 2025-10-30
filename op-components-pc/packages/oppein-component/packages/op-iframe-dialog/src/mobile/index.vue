<template>
  <div class="iframe-popup">
    <van-popup
      v-model="visible"
      v-loading="loading"
      position="bottom"
      close-on-popstate
      :close-on-click-overlay="!loading"
      element-loading-text="页面加载中"
      element-loading-spinner="el-icon-loading"
      :style="{ height: '90%' }"
      @closed="closeDialog"
    >
      <div class="iframe-popup__container">
        <!-- iframe -->
        <template v-if="url">
          <iframe ref="iframeRef" :src="url" frameborder="0" width="100%" height="100%" @load="handleLoad"></iframe>
        </template>
      </div>
    </van-popup>
  </div>
</template>

<script>
import props from '../props'
export default {
  name: 'IframeDialog',
  props,
  data() {
    return {
      visible: true,
      loading: true
    }
  },
  created() {},
  methods: {
    handlePostMessage(ev) {
      this.onMessage(ev, this.closeDialog, this.$refs.iframeRef.contentWindow)
    },
    submit(data) {
      this.$emit('returnValue', data)
      this.closeDialog()
    },
    handleLoad() {
      this.loading = false
      window.addEventListener('message', this.handlePostMessage)
    },
    closeDialog() {
      window.removeEventListener('message', this.handlePostMessage)
      this.visible = false
      this.$emit('close')
    }
  }
}
</script>
<style lang="postcss" scoped>
.iframe-popup {
  &__container {
    height: 98%;
  }
}
</style>

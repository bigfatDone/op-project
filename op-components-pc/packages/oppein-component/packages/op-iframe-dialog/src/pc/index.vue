<template>
  <el-dialog
    v-loading="loading"
    element-loading-text="页面加载中"
    class="iframe-dialog"
    :visible.sync="visible"
    :width="width"
    :title="title"
    :close-on-click-modal="false"
    destroy-on-close
    custom-class="iframe-dialog-content"
    append-to-body
    @closed="closeDialog"
  >
    <div slot="default">
      <!-- iframe -->
      <template v-if="url">
        <iframe ref="iframeRef" :src="url" frameborder="0" width="100%" :height="height" @load="handleLoad"></iframe>
      </template>
    </div>
    <div v-if="showFooter" class="iframe-dialog__footer">
      <el-button size="mini" plain @click="closeDialog">关闭</el-button>
    </div>
  </el-dialog>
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
.iframe-dialog {
  &__footer {
    text-align: center;
    padding: 10px 20px;
    background-color: #f9fafc;
    border-top: 1px solid #e4e7ed;
  }
}
</style>
<style lang="postcss">
.iframe-dialog-content {
  margin-top: 1em !important;
}
</style>

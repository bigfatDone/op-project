<template>
  <div>
    <el-dialog
      :title="dialogTitle || '全屏预览'"
      :visible.sync="dialogVisible"
      :fullscreen="true"
      :modal="false"
      :before-close="handleClose"
      :destroy-on-close="true"
    >
      <iframe
        ref="iframe"
        frameborder="0"
        width="100%"
        :height="`${windowHeight - 45}px`"
      ></iframe>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: "fullViewPdf",
  props: ["pdfUrl", "dialogTitle"],
  data() {
    return {
      dialogVisible: false,
      windowHeight: 0,
      beforeRouteQty: 0,
      afterRouterQty: 0
    };
  },
  mounted() {
    this.windowHeight = window.innerHeight;
  },
  methods: {
    openDialog() {
      this.beforeRouteQty = window.history.length;
      this.dialogVisible = true;
      this.$nextTick(() => {
        this.$refs.iframe.contentWindow.location.replace(this.pdfUrl);
      });
    },
    handleClose() {
      this.afterRouterQty = window.history.length;
      this.$refs.iframe.src = "about:blank";
      try {
        this.$refs.iframe.contentWindow.document.write("");
        this.$refs.iframe.contentWindow.document.clear();
      } catch (e) {}

      //把iframe从页面移除
      this.$refs.iframe.parentNode.removeChild(this.$refs.iframe);
      this.dialogVisible = false;
      const counter = this.afterRouterQty - this.beforeRouteQty;
      if (counter > 0) {
        this.$router.go(-counter);
      }
    }
  }
};
</script>

<style scoped>
/deep/.el-dialog__body {
  padding: unset !important;
}
</style>

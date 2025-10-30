<template>
  <div>
    <el-dialog
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      :fullscreen="true"
      :before-close="handleClose"
    >
      <iframe
        v-if="!isVuePdf"
        :src="pdfUrl"
        frameborder="0"
        width="100%"
        :height="`${windowHeight - 45}px`"
      ></iframe>
      <vuePdfComp
        v-else
        :pdfUrl="pdfUrl"
        :pdfHeight="windowHeight - 45"
      ></vuePdfComp>
    </el-dialog>
  </div>
</template>
<script>
import vuePdfComp from "./vuePdfComp.vue";
export default {
  name: "fullViewPdf",
  props: ["pdfUrl", "dialogTitle", "isVuePdf"],
  components: {
    vuePdfComp
  },  
  data() {
    return {
      dialogVisible: false,
      windowHeight: 0,
      pdfParams: {
        pageNum: 1,
        totalPageNum: 0,
        url: "",
        height: 0
      },
    };
  },
  mounted() {
    this.windowHeight = window.innerHeight;
  },
  methods: {
    openDialog() {
      this.dialogVisible = true;
    },
    handleClose() {
      if (this.dialogTitle === "签署") {
        this.$emit("updataSignInfo");
      }
      this.dialogVisible = false;
    }
  }
};
</script>

<style scoped>
/deep/.el-dialog__body {
  padding: unset !important;
}
</style>

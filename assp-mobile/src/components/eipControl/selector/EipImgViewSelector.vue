<template>
  <div>
    <el-button type="primary" size="small" @click="viewFile()">{{ labelName }}</el-button>
    <ViewFiles
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="closeViewFiles"
    ></ViewFiles>
  </div>
</template>

<script>
import ViewFiles from "@/components/common/viewFiles.vue";
import {Base64} from "js-base64";
export default {
  name: "EipImgViewSelector",
  components: {
    ViewFiles
  },
  props: {
    labelName: String,
    departmentId: String // 图片url，借字段用
  },
  data() {
    return {
      filesUrl: "",
      toShowFileView: false
    };
  },
  methods: {
    viewFile() {
      this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(this.departmentId)
      )}`;
      this.$store.dispatch("filesUpload/setIsToGoBack", false);
      this.toShowFileView = true;
    },
    closeViewFiles() {
      this.toShowFileView = false;
      this.$store.dispatch("filesUpload/setIsToGoBack", true);
    }
  }
};
</script>

<style scoped>

</style>

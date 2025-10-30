<template>
  <el-dialog
    :title="title"
    :visible.sync="importDialogVisible"
    width="600px"
    top="30vh"
    :close-on-click-modal="false"
    v-if="importDialogVisible"
  >
    <div style="height:150px;padding-left: 20px ;">
      <el-upload
        style="display: inline-block;"
        :action="imporCheckUrl"
        :on-success="hadleUploadResult"
        :on-error="hadleUploadResult"
        :headers="uploadHeaders"
        :on-exceed="onExceed"
        with-credentials
        accept=".zip"
        :before-upload="beforeUpload"
        :limit="1"
        :data="{ isCheck: true }"
        :auto-upload="false"
        ref="upload"
      >
        <el-button size="small" icon="el-icon-upload">选择文件</el-button>
      </el-upload>
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        @click="submitImport"
        element-loading-text="拼命导入中"
        v-loading.fullscreen.lock="fullscreenLoading"
        >确 定</el-button
      >
      <el-button @click="importDialogVisible = false">取 消</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { getCookie } from "@/helper/cookieExpand";
export default {
  name: "importFile",
  props: {
    imporCheckUrl: String,
    title: String,
    importSuccess: Function
  },
  data() {
    return {
      fullscreenLoading: false,
      importDialogVisible: false
    };
  },
  computed: {
    uploadHeaders: function() {
      var token = getCookie("Oauth2-AccessToken");
      return {
        Authorization: "Bearer " + token,
        appCode: "ASSP",
        subAppCode: "ASSPPC003",
        "Oauth2-AccessToken": token
      };
    }
  },
  methods: {
    openDialog() {
      this.importDialogVisible = true;
    },
    hadleUploadResult(response, file, fileList) {
      console.log(response);
      this.fullscreenLoading = false;
      if (response.state) {
        this.$message.success("文件导入成功");
        this.importDialogVisible = false;
        this.importSuccess && this.importSuccess();
        this.$refs.upload.clearFiles();
      } else {
        this.$message.success(response.message || "文件导入失败，请重新尝试");
      }
    },
    beforeUpload(file) {
      if (!file.name.endsWith(".zip")) {
        this.$message.warning("只能导入zip文件!");
        return false;
      }
      this.fullscreenLoading = true;
    },
    onExceed(file) {
      this.$message.warning("只能选择一个zip文件!");
    },
    submitImport() {
      if (
        !this.$refs.upload.uploadFiles ||
        this.$refs.upload.uploadFiles.length == 0
      ) {
        this.$message.warning("请选择要导入的文件!");
        return false;
      }
      this.$refs.upload.submit();
    }
  }
};
</script>

<template>
  <div v-if="noAction">
    <el-upload
      ref="elUpload"
      class="upload-demo"
      action=""
      :http-request="uploadFile"
      :file-list="fileList"
      with-credentials
      :show-file-list="canShowList"
      :on-success="success"
      :on-error="error"
      :on-progress="progress"
      :on-remove="handleRemove"
      :on-preview="handlePreview"
      :before-upload="beforeAvatarUpload"
      :multiple="multiple"
      :limit="limit"
      :list-type="listType || 'text'"
      :headers="{
        AppCode: 'ASSP',
        SubAppCode: 'ASSPPC001'
      }"
    >
      <el-tooltip placement="right" effect="light">
        <div slot="content">
          附件格式支持：{{ accept }} <br /><span v-if="msg">{{ msg }}</span>
        </div>
        <el-button size="mini" round icon="el-icon-plus">{{ name }}</el-button>
      </el-tooltip>
      <template #tip>
        <div class="el-upload__tip">
          <span>只能上传 {{ accept }} 文件，</span>
          文件大小不超过 {{ limitSizeView }}
        </div>
      </template>
    </el-upload>
  </div>
  <div v-else>
    <el-upload
      ref="elUpload"
      class="upload-demo"
      :action="actionUrl"
      :file-list="fileList"
      with-credentials
      :show-file-list="canShowList"
      :on-success="success"
      :on-error="error"
      :on-progress="progress"
      :on-remove="handleRemove"
      :on-preview="handlePreview"
      :before-upload="beforeAvatarUpload"
      :multiple="multiple"
      :limit="limit"
      :list-type="listType || 'text'"
      :headers="{
        AppCode: 'ASSP',
        SubAppCode: 'ASSPPC001'
      }"
    >
      <el-tooltip placement="right" effect="light">
        <div slot="content">
          附件格式支持：{{ accept }} <br /><span v-if="msg">{{ msg }}</span>
        </div>
        <el-button size="mini" round icon="el-icon-plus">{{ name }}</el-button>
      </el-tooltip>
    </el-upload>
  </div>
  <!--<el-button size="mini" round icon="el-icon-plus" @click="test">{{name}}</el-button>-->
</template>
<script>
import req from "@/request.js";
import { Loading } from "element-ui";
import { imgExt } from "@/helper/constant";
import ImagePreview from "@/components/common/ImagePreview";
import { AuthParams } from "@/helper/constant";
export default {
  name: "HtFileUpload",
  props: [
    "limit",
    "uploadType",
    "accept",
    "name",
    "multiple",
    "msg",
    "canShowList",
    "value",
    "listType",
    "noAction",
    "limitSize"
  ],
  computed: {
    actionUrl: function() {
      return (
        req.getContext().portal +
        "/system/file/v1/upload?uploadType=" +
        this.uploadType +
        "&" +
        AuthParams()
      );
    },
    fileList: function() {
      // FIXME: 暂时没找到原因，会传入一个JSON字符串进来
      let _value = this.value;
      if (typeof this.value === "string") {
        _value = JSON.parse(_value);
      }
      (_value || []).forEach(item => {
        if (!item.name) {
          item.name = item.fileName;
          item.url = req.getContext().oss + item.filePath;
        }
      });
      return _value || [];
    },
    limitSizeView({ limitSize }) {
      if (limitSize > 1024) {
        return (limitSize / 1024).toFixed(0) + "mb";
      } else {
        return limitSize + "kb";
      }
    },
  },
  methods: {
    // test() {
    //   let data = {
    //     fileName: "测试图片",
    //     extName: "jpg",
    //     filePath: "ASSP/Approval/1263733388364742656.png"
    //   };
    //   this.$emit("uploadSuccess", { file: data });
    // },
    progress() {
      Loading.service("文件上传中");
    },
    handleFileList(fileList) {
      if (this.value) {
        const newFileList = fileList.map(item => {
          if (item.response) {
            let value = JSON.parse(item.response.value);
            item = {
              fileName: value.fileName,
              extName: value.extName,
              filePath: value.filePath,
              size: value.size
            };
          }
          return item;
        });
        console.log("newFileList", newFileList);
        this.$emit("input", newFileList);
      }
    },
    error() {
      let loadingInstance = Loading.service("文件上传中");
      this.$nextTick(() => {
        // 以服务的方式调用的 Loading 需要异步关闭
        loadingInstance.close();
      });
      this.$message({
        type: "error",
        message: "文件上传失败"
      });
    },
    success(response, file, fileList) {
      let loadingInstance = Loading.service("文件上传中");
      this.$nextTick(() => {
        // 以服务的方式调用的 Loading 需要异步关闭
        loadingInstance.close();
      });
      if (response.state) {
        let value = JSON.parse(response.value);
        let data = {
          fileName: value.fileName,
          extName: value.extName,
          filePath: value.filePath,
          size: value.size
        };
        this.$emit("uploadSuccess", { file: data });
        this.handleFileList(fileList);
      } else {
        this.$message({
          type: "error",
          message: "文件上传失败"
        });
      }
    },
    getSize(fileExt) {
      let typeList = "jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx".split(",");
      if (typeList.indexOf(fileExt) != -1) {
        return 20;
      }
      return 200;
    },
    beforeAvatarUpload(file) {
      var FileExt = file.name.replace(/.+\./, "");
      let fileSize = file.size / 1024 / 1024;
      let maxSize = this.getSize(FileExt);
      if (file.size > 1024 * this.limitSize) {
        this.$message.error(`文件大小不能超过${this.limitSizeView}`);
        return false;
      }
      if (fileSize > maxSize) {
        let title = "图片和课件附件仅限20m以内！";
        if (maxSize == 200) {
          title = "图片和课件附件仅限20m以内！！";
        }
        this.$message({
          type: "warning",
          message: title
        });
        return false;
      }
      if (this.accept) {
        if (this.accept.split(",").indexOf(FileExt.toLowerCase()) === -1) {
          this.$message({
            type: "warning",
            message: "请上传后缀名为" + this.accept + "类型的图片"
          });
          return false;
        }
      }
    },
    uploadFile(file, fileList) {
      this.fileList.push(file.file);
      this.$emit("input", this.fileList);
    },
    handlePreview(file) {
      if (imgExt.includes(file.extName)) {
        ImagePreview({
          urlList: [file.url]
        });
      }
    },
    handleRemove(file, fileList) {
      this.handleFileList(fileList);
    },
    clearFiles() {
      this.$refs.elUpload.clearFiles();
    }
  }
};
</script>

<style scoped></style>

<template>
  <div class="inputs mobile-attachment" ref="inputs">
    <ht-file
      v-if="resetFileData"
      style="display: inline-block;overflow-x: auto;width: 100%;"
      v-model="inputVal"
      :name="inputName"
      :downloadable="false"
      :permission="permission"
      :size="20"
      :limit="limits"
      :validate="inputValidate"
      :multiple="multiple"
      :accept="acceptFile"
      :propConfList="propConfList"
      :actionUrl="actionUrl"
      :header="oauth2Header"
      :beforeUpload="beforeAvatarUpload"
      :column-show="{ fileType: false, fileSize: false }"
      ref="upload"
      @preview="preview"
      @download="download"
      @onSuccess="onSuccess"
      :onError="onError"
      with-credentials
    >
      <el-button
        icon="el-icon-download"
        slot="append"
        v-if="
          permission == 'w' &&
            (templateUrl == undefined || templateUrl.length > 0)
        "
        type="warning"
        size="mini"
        @click="downloadExcel(templateUrl)"
        round
        >下载模板</el-button
      >
    </ht-file>

    <!-- @before-upload="beforeAvatarUpload" -->
    <!-- 预览压缩文件-->
    <FileTree ref="fileTreeSearch" :fileTree="fileTree" :fileId="fileId" />
    <!-- 预览pdf.word等文件格式 -->
    <Pdf ref="pdfSearch" :src="src" :fileId="fileId" />
    <!-- 预览excel.jpg.png.txt等文件格式 -->
    <IframeSrc ref="iframeSrcSearch" :iframeSrc="iframeSrc" :fileId="fileId" />
    <!-- 文件预览 -->
    <ViewFiles
      :toShowFileView="toShowFileView"
      :filesUrl="filesUrl"
      @closeViewFiles="closeViewFiles"
    ></ViewFiles>
  </div>
</template>
<script>
import { mapState } from "vuex";
import utils from "@/utils.js";
import req from "@/request.js";
import Pdf from "@/components/common/pdf.vue";
import IframeSrc from "@/components/common/iframeSrc.vue";
import FileTree from "@/components/common/fileTree.vue";
import { AuthParams } from "@/helper/constant";
import { Toast, ImagePreview } from "vant";
import { getToken } from "@/helper/url.js";
import ViewFiles from "@/components/common/viewFiles.vue";
export default {
  name: "eip-attachment",
  components: { Pdf, IframeSrc, FileTree, ViewFiles, [Toast.name]: Toast },
  props: [
    "validate",
    "value",
    "name",
    "permission",
    "size",
    "limit",
    "multiple",
    "accept",
    "propConf",
    "templateUrl"
  ],
  data() {
    return {
      limits: 9999,
      propConfList: [],
      inputVal: this.value,
      src: "",
      filesUrl: "", // 文件预览
      toShowFileView: false, // 文件预览
      fileId: "",
      fileTree: "",
      iframeSrc: "",
      acceptFile: "",
      newValidate: null,
      uploadType: "bpmForm",
      resetFileData: true
    };
  },
  computed: mapState({
    inputValidate: function() {
      if (this.newValidate) {
        return this.newValidate;
      }
      var validateObj = this.$store.state.index.validate;
      let requiredObj = {};
      if (this.validate) {
        requiredObj = {
          required: true
        };
      }
      return utils.addRequiredOrNot(
        this.permission,
        requiredObj,
        validateObj,
        this
      );
    },
    header: state => {
      return { Authorization: `Bearer ${state.login.currentUser.token}` };
    },
    oauth2Header() {
      let AccessToken = getToken();
      return {
        "Oauth2-AccessToken": AccessToken
      };
    },
    actionUrl: function() {
      return (
        req.getContext().portal +
        "/system/file/v1/upload?uploadType=" +
        this.uploadType +
        "&" +
        AuthParams
      );
    },
    inputName: function() {
      let labeldesc = "";
      if (
        this.$slots &&
        this.$slots.labeldesc &&
        this.$slots.labeldesc[0].children &&
        this.$slots.labeldesc[0].children[0].text
      ) {
        labeldesc = this.$slots.labeldesc[0].children[0].text;
        return this.name ? this.name : utils.getName() + "-" + labeldesc;
      } else {
        return this.name ? this.name : utils.getName();
      }
    }
  }),
  watch: {
    inputVal(val) {
      this.$emit("input", val);
    }
  },
  mounted() {
    if (this.limit) {
      this.limits = Number(this.limit);
    }
    // 设置样式
    let clientWidth = document.body.clientWidth;
    let inputs = this.$refs.inputs;
    if (
      inputs &&
      inputs.parentElement.previousElementSibling &&
      inputs.parentElement.previousElementSibling.style.width
    ) {
      inputs.style.marginLeft =
        "-" + inputs.parentElement.previousElementSibling.style.width;
    }
  },
  beforeDestroy() {},
  destroyed() {},
  created() {
    if (this.propConf) {
      let list = JSON.parse(this.propConf);
      list.forEach(element => {
        if (element.desc) {
          if (element.requried) {
            element.inputValidate = "required:true";
          }
          this.propConfList.push(element);
        }
      });
    }
    if (this.accept) {
      this.acceptFile = "." + this.accept.split(",").join(",.");
    }
    this.$validator = this.$root.$validator;
  },
  methods: {
    onSuccess(response, file, fileList) {
      if (file.response.status == false || file.response.state == false) {
        this.$message.warning(file.response.message || "附件未上传成功");
        this.resetFileData = false;
        this.$nextTick(() => {
          fileList.pop();
          this.inputVal = JSON.stringify(fileList);
          this.$emit("input", this.inputVal);
          this.resetFileData = true;
        });
      }
      this.$loading().close();
    },
    onError() {
      this.$loading().close();
    },
    downloadExcel() {
      var sUrl =
        req.getContext().front + templateUrl
          ? templateUrl
          : "/excel/培训签到模板.xlsx";
      var isChrome = navigator.userAgent.toLowerCase().indexOf("chrome") > -1;
      var isSafari = navigator.userAgent.toLowerCase().indexOf("safari") > -1;
      if (isChrome || isSafari) {
        //Creating new link node.
        var link = document.createElement("a");
        link.href = sUrl;
        if (link.download !== undefined) {
          //Set HTML5 download attribute. This will prevent file from opening if supported.
          var fileName = sUrl.substring(sUrl.lastIndexOf("/") + 1, sUrl.length);
          link.download = fileName;
        }
        //Dispatching click event.
        if (document.createEvent) {
          var e = document.createEvent("MouseEvents");
          e.initEvent("click", true, true);
          link.dispatchEvent(e);
          return true;
        }
        if (sUrl.indexOf("?") === -1) {
          sUrl += "?download";
        }
        window.open(sUrl, "_self");
      } else if ("msSaveOrOpenBlob" in navigator) {
        window.location.href = sUrl;
      }

      // Force file download (whether supported by server).
    },
    beforeAvatarUpload(file) {
      // 文件类型限制
      const name = file.name ? file.name : "";
      const ext = name
        ? name.substr(name.lastIndexOf(".") + 1, name.length)
        : true;
      const isExt = this.accept.indexOf(ext) < 0;
      if (isExt) {
        if (this.accept == "" || this.accept == undefined) {
          Toast("请配置可上传文件的格式!");
          // this.$message.error("请配置可上传文件的格式!");
        } else {
          Toast(`上传的附件只能是${this.accept}格式!`);
          // this.$message.error("上传的附件只能是 " + this.accept + "格式!");
        }
      } else {
        this.$loading({
          fullscreen: true
        });
      }
      return !isExt;
    },
    download(file) {
      if (!file.response && !file.response.value) {
        this.$message.warning("请稍后再试！");
        return;
      }
      if (file.response.status == false || file.response.state == false) {
        this.$message.warning(file.response.message || "附件未上传成功");
        return;
      }
      var fileData = JSON.parse(file.response.value);
      //  window.location.href = window.context.oss + fileData.filePath;
      // this.$store.dispatch("menu/downloadFile", fileData.fileId);
      let images = [
        "bmp",
        "jpg",
        "png",
        "tif",
        "gif",
        "pcx",
        "tga",
        "exif",
        "fpx",
        "svg",
        "psd",
        "cdr",
        "pcd",
        "dxf",
        "ufo",
        "eps",
        "ai",
        "raw",
        "WMF",
        "webp"
      ];
      if (images.indexOf(fileData.extName.toLowerCase()) != -1) {
        this.downloadIamge(
          window.context.oss + fileData.filePath,
          fileData.fileName
        );
      } else {
        this.downloadByUrl(window.context.oss + fileData.filePath);
      }
    },
    downloadIamge(imgsrc, name) {
      //下载图片地址和图片名
      let image = new Image();
      // 解决跨域 Canvas 污染问题
      image.setAttribute("crossOrigin", "anonymous");
      image.onload = function() {
        let canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        let context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, image.width, image.height);
        let url = canvas.toDataURL("image/png"); //得到图片的base64编码数据
        let a = document.createElement("a"); // 生成一个a元素
        let event = new MouseEvent("click"); // 创建一个单击事件
        a.download = name || "photo"; // 设置图片名称
        a.href = url; // 将生成的URL设置为a.href属性
        a.dispatchEvent(event); // 触发a的单击事件
      };
      image.src = imgsrc;
    },
    downloadByUrl(url) {
      var sUrl = url;
      var isChrome = navigator.userAgent.toLowerCase().indexOf("chrome") > -1;
      var isSafari = navigator.userAgent.toLowerCase().indexOf("safari") > -1;
      if (isChrome || isSafari) {
        //Creating new link node.
        var link = document.createElement("a");
        link.href = sUrl;
        if (link.download !== undefined) {
          //Set HTML5 download attribute. This will prevent file from opening if supported.
          var fileName = sUrl.substring(sUrl.lastIndexOf("/") + 1, sUrl.length);
          link.download = fileName;
        }
        //Dispatching click event.
        if (document.createEvent) {
          var e = document.createEvent("MouseEvents");
          e.initEvent("click", true, true);
          link.dispatchEvent(e);
          return true;
        }
        if (sUrl.indexOf("?") === -1) {
          sUrl += "?download";
        }
        window.open(sUrl, "_self");
      } else if ("msSaveOrOpenBlob" in navigator) {
        window.location.href = sUrl;
      }
    },
    preview(files) {
      let path = "";
      if (files.response && files.response.value) {
        const fileData = JSON.parse(files.response.value);
        path = `${window.context.oss}${fileData.filePath}`;
      } else if (files.fullPath) {
        path = files.fullPath;
      } else if (files.url) {
        path = files.url;
      } else {
        this.$message.warning("请稍后再试！");
        return;
      }
      const typeArr = path.split(".");
      const type = typeArr[typeArr.length - 1];
      if (["jpg", "png", "jpeg", "gif"].includes(type.toLowerCase())) {
        const _self = this;
        this.$store.dispatch("filesUpload/setIsToGoBack", false);
        ImagePreview({
          closeable: true,
          images: [path],
          onClose() {
            _self.$store.dispatch("filesUpload/setIsToGoBack", true);
          }
        });
      } else {
        this.filesUrl = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
          Base64.encode(path)
        )}`;
        this.$store.dispatch("filesUpload/setIsToGoBack", false);
        this.toShowFileView = true;
      }
    },
    closeViewFiles() {
      this.toShowFileView = false;
      this.$store.dispatch("filesUpload/setIsToGoBack", true);
    }
  }
};
</script>
<style lang="scss">
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
.mobile-attachment {
  position: relative;
  margin-left: -10px;
}
::v-deep .el-icon-check {
  font-size: 17px;
  font-weight: bold;
}
.van-toast--html .van-toast__text,
.van-toast--text .van-toast__text {
  width: 100%;
}
</style>

<template>
  <div class="inputs" ref="inputs">
    <ht-file
      style="display: inline-block;width:100%"
      v-if="resetFileData"
      v-model="inputVal"
      :name="inputName"
      :permission="permission"
      :size="+size || 20"
      :limit="limits"
      :validate="inputValidate"
      :multiple="multiple"
      :accept="acceptFile"
      :propConfList="propConfList"
      :actionUrl="actionUrl"
      :header="header"
      :beforeUpload="beforeAvatarUpload"
      ref="upload"
      @preview="previewFile"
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
  </div>
</template>

<script>
import { mapState } from "vuex";
import utils from "@/utils.js";
import req from "@/request.js";
import Pdf from "@/components/common/pdf.vue";
import IframeSrc from "@/components/common/iframeSrc.vue";
import FileTree from "@/components/common/fileTree.vue";
import permission from "@/mixins/permission";
import downloadAliyunFilesMixins from "@/mixins/downloadAliyunFiles.js";
import ImagePreview from "@/components/common/ImagePreview";
import { imgExt, videoExt } from "@/helper/constant";
import { AuthParams } from "@/helper/constant";
export default {
  name: "eip-attachment",
  mixins: [downloadAliyunFilesMixins],
  components: {
    Pdf,
    IframeSrc,
    FileTree
  },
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
      let requiredObj = {
        required: !!this.validate
      };
      return utils.addRequiredOrNot(
        this.permission,
        requiredObj,
        validateObj,
        this
      );
    },
    header: state => {
      return {
        Authorization: `Bearer ${state.login.currentUser.token}`,
        AppCode: "ASSP",
        SubAppCode: "ASSPPC001"
      };
    },
    actionUrl: function() {
      return (
        req.getContext().portal +
        "/system/file/v1/upload?uploadType=" +
        this.uploadType +
        "&" +
        AuthParams()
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
      this.$loading().close();
    },
    value(val, oldVal) {
      if (val && val !== oldVal) this.inputVal = val;
    }
  },
  mounted() {
    if (this.limit) {
      this.limits = Number(this.limit);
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
    previewFile(file) {
      let _url, _type;
      if (file.response) {
        const fileData = JSON.parse(file.response.value);
        if (fileData.filePath.includes("oss-cn-shenzhen.aliyuncs.com") || fileData.filePath.includes("oppein.com")) {
          _url = `${fileData.filePath}`;
        } else {
          _url = `${window.context.oss}/${fileData.filePath}`;
        }
        _type = fileData.extName;
      } else {
        _type = file.type.toLowerCase();
        if (file.url.includes("oss-cn-shenzhen.aliyuncs.com") || file.url.includes("oppein.com")) {
          _url = `${file.url}`
        } else {
          _url = `${window.context.oss}/${file.url}`
        }
      }
      if (imgExt.includes(_type)) {
        ImagePreview({
          urlList: [_url]
        });
      } else {
        utils.openPreview(_url);
      }
    },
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
    downloadExcel(templateUrl) {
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
      let ext = name
        ? name.substr(name.lastIndexOf(".") + 1, name.length)
        : true;
      ext = ext.toLowerCase();
      const isExt = this.accept.indexOf(ext) < 0;
      if (isExt) {
        if (this.accept == "" || this.accept == undefined) {
          this.$message.error("请配置可上传文件的格式!");
        } else {
          this.$message.error("上传的附件只能是 " + this.accept + "格式!");
        }
      }
      return !isExt;
    },
    download(file) {
      let fileData;
      if (file.response) {
        if (!file.response.value) {
          this.$message.warning("请稍后再试！");
          return;
        }
        if (file.response.status == false || file.response.state == false) {
          this.$message.warning(file.response.message || "附件未上传成功");
          return;
        }
        fileData = JSON.parse(file.response.value);
        fileData.path = fileData.filePath;
        fileData.type = fileData.extName;
        fileData.name = fileData.fileName;
      } else if (file.path) {
        fileData = file;
      } else {
        this.$message.warning("请稍后再试！");
        return;
      }
      this.downLoadItem(fileData); // downloadAliyunFiles mixins 的方法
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
        //兼容IE11下载图片
        if (!!window.ActiveXObject || "ActiveXObject" in window) {
          // 截取base64的数据内容（去掉前面的描述信息，类似这样的一段：data:image/png;base64,）并解码为2进制数据
          var bstr = atob(url.split(",")[1]);
          // 获取解码后的二进制数据的长度，用于后面创建二进制数据容器
          var n = bstr.length;
          // 创建一个Uint8Array类型的数组以存放二进制数据
          var u8arr = new Uint8Array(n);
          // 将二进制数据存入Uint8Array类型的数组中
          while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
          }
          // 创建blob对象
          var blob = new Blob([u8arr]);
          // 调用浏览器的方法，调起IE的下载流程
          window.navigator.msSaveOrOpenBlob(blob, name);
        } else {
          let event = new MouseEvent("click"); // 创建一个单击事件
          a.download = name || "photo"; // 设置图片名称
          a.href = url; // 将生成的URL设置为a.href属性
          a.dispatchEvent(event); // 触发a的单击事件
        }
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
      if (!files.response && !files.response.value) {
        this.$message.warning("请稍后再试！");
        return;
      }
      var fileData = JSON.parse(files.response.value);
      var id = fileData.fileId;
      this.$store.dispatch("menu/onlinePreview", id).then(data => {
        this.fileId = id;
        if (data.result == "html") {
          this.iframeSrc = req.getContext().portal + data.pdfUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "txt") {
          this.iframeSrc = req.getContext().portal + data.TxtUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "picture") {
          this.iframeSrc = req.getContext().portal + data.currentUrl;
          this.$refs.iframeSrcSearch.handleOpen();
        } else if (data.result == "compress") {
          this.fileTree = JSON.parse(data.fileTree).childList;
          this.$refs.fileTreeSearch.handleOpen();
        } else {
          this.src = req.getContext().portal + data.pdfUrl;
          this.$refs.pdfSearch.handleOpen();
        }
      });
    }
  }
};
</script>

<style lang="stylus" scoped>
div[aria-invalid='true']>>>.el-input__inner,
div[aria-invalid='true']>>>.el-input__inner:focus {
  border-color: #f56c6c;
}

::v-deep .el-icon-check {
  font-size: 17px;
  font-weight: bold;
}
</style>

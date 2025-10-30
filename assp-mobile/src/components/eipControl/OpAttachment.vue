<template>
  <!-- 对接文件上传平台组件 -->
  <div
    class="uploads"
    ref="uploads"
    v-if="permission !== 'n'"
    style="width: 100%;"
  >
    <span style="color:#999; padding-right:1em;" v-if="showLimitTips !== false"
      >最多上传{{ limits }}个附件</span
    >
    <op-file-upload
      v-model="uploadList"
      :maxSize="fileMaxSize ? Number(fileMaxSize) : 0"
      size="mini"
      :props="{
        name: 'prop1',
        src: 'ossKey'
      }"
      :multiple="multiple"
      :isDownload="true"
      :isUpload="isHandle"
      :isDelete="isHandle"
      :accept="acceptFile"
      :maxLength="limits"
      :actionsType="actionsType"
      :listType="listType"
      business-type="dynamicForm"
      :on-file-name-click="handleNameClick"
    ></op-file-upload>
    <input
      ref="inputEl"
      type="hidden"
      v-model="uploadList"
      v-validate="inputValidate"
      :name="inputName"
    />
    <ht-field-tail :fieldName="inputName" :inputValue="uploadList" />

    <van-dialog
      v-model="showPopup"
      title="编辑图片备注"
      @cancel="showPopup = false"
      @confirm="handleConfirm"
      show-cancel-button
      get-container="body"
    >
      <van-field
        v-if="currentItem"
        v-model="changeText"
        placeholder="请输入图片备注"
      />
    </van-dialog>
  </div>
</template>
<script>
import hotentUtils from "@third-part/hotent-ui/src/utils.js";
import utils from "@/utils.js";
export default {
  name: "OpAttachment",
  props: {
    validate: {
      type: String
    },
    value: {
      type: String
    },
    name: {
      type: String
    },
    permission: {
      type: String
    },
    fileMaxSize: {
      type: String
    },
    limit: {
      type: String
    },
    multiple: {
      type: Boolean,
      default: false
    },
    accept: {
      type: String
    },
    showLimitTips: {
      type: Boolean,
      default: true
    },
    fileUploadType: {
      type: String
    }
  },
  data() {
    return {
      limits: 9999,
      uploadList: [],
      ossPath: window.context.oss,
      showPopup: false,
      currentItem: null,
      changeText: ""
    };
  },
  watch: {
    uploadList(val) {
      let newData = [];
      if (Array.isArray(val)) {
        newData = val.map(item => {
          return {
            size: item.size,
            url: item.fullPath,
            path: item.path,
            oldName: item.name,
            uploadTime: item.uid,
            name: item.name,
            type: item.suffix
          };
        });
      }
      this.$emit("input", JSON.stringify(newData));
    },
    value() {
      if (!this.value) {
        this.uploadList = [];
      }
    }
  },
  computed: {
    isHandle() {
      return this.permission === "w" || this.permission === "b";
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
    },
    inputValidate: function() {
      var validateObj = {};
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
    actionsType() {
      let fujianUploadTypeArr = ["camera", "video", "pickImg", "pickVideo"];
      if (this.fileUploadType) {
        fujianUploadTypeArr = JSON.parse(this.fileUploadType);
      }
      return fujianUploadTypeArr;
    },
    acceptFile() {
      return this.accept;
    },
    listType() {
      return "text";
    }
  },
  mounted() {
    if (this.limit) {
      this.limits = Number(this.limit);
    }
    const { subScopeEl } = hotentUtils.getSubScopeElAndIndex(this.$el);
    //如果是编辑或者必填的情况下。但是该行不允许编辑，则将权限修改为只读
    if (
      subScopeEl &&
      (subScopeEl.getAttribute("row_readonly") == "true" ||
        subScopeEl.getAttribute("row_readonly") === true) &&
      (this.permission == "w" || this.permission == "b")
    ) {
      this.permission = "r";
    }
    this.$nextTick(() => {
      this.$el.parentElement.style.minWidth = "90%";
      this.$el.parentElement.style.marginLeft = 0;
      // this.$el.parentElement.style.marginTop = '40px';
    });
  },
  beforeDestroy() {},
  destroyed() {},
  created() {
    this.$validator = this.$root.$validator;
    if (this.value) this.dataInit();
  },
  methods: {
    //获取指定字符串点最后一个字符
    substringType(str) {
      let valueArr = str.split(".");
      return valueArr[valueArr.length - 1];
    },
    dataInit() {
      let oldData = JSON.parse(this.value);
      if (Array.isArray(oldData)) {
        oldData = oldData.map(item => {
          if (item.response) {
            const fileObj = JSON.parse(item.response.value);
            return {
              name: item.name,
              suffix: item.type,
              ossKey: item.filePath,
              size: item.response,
              path: fileObj.filePath,
              url: fileObj.filePath,
              filename: item.name,
              fullPath: `${this.ossPath}${fileObj.filePath}`
            };
          } else {
            return {
              name: item.name,
              suffix: item.type,
              ossKey: item.path,
              path: item.path,
              uid: item.uploadTime,
              size: item.size,
              url: item.path,
              filename: item.name,
              fullPath: item.url
            };
          }
        });
      }
      this.uploadList = oldData;
    },
    handleNameClick(item) {
      this.currentItem = item;
      if (this.currentItem.prop1) {
        this.changeText = this.currentItem.prop1;
      }
      this.showPopup = true;
    },
    handleConfirm() {
      if (!this.currentItem.prop1) {
        this.$set(this.currentItem, "prop1", this.changeText);
      } else {
        this.currentItem.prop1 = this.changeText;
      }
      this.changeText = "";
      this.showPopup = false;
    }
  }
};
</script>
style

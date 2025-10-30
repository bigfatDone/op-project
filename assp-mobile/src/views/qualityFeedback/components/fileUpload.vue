<template>
  <op-file-upload
    :maxSize="maxSize"
    :maxLength="maxLength"
    :accept="accept"
    v-model="uploadList"
    size="mini"
    business-type="qualityFeedback"
    sysPlatForm="ASSP"
    :key="keyIndex"
    :onSuccess="handleSuccess"
  ></op-file-upload>
</template>
<script>
export default {
  props: {
    value: {
      type: String,
      default: ""
    },
    maxSize: {
      type: Number,
      default: 100
    },
    maxLength: {
      type: Number,
      default: 10
    },
    accept: {
      type: String,
      default:
        "jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
    },
    keyIndex: {
      type: String,
      default: ""
    },
    onSuccess: {
      type: Function
    },
    onChange: {
      type: Function
    }
  },
  data() {
    return {
      uploadList: []
    };
  },
  watch: {
    uploadList(val, oval) {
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
      if (val.length != oval.length) this.onChange && this.onChange();
    },
    value() {
      if (!this.value) {
        this.uploadList = [];
      } else {
        this.dataInit();
      }
    }
  },
  created() {
    if (this.value) this.dataInit();
  },
  updated() {
    // 注意：这里是 updated 而不是 update
    console.log("Component updated!", this.uploadList, this.keyIndex);
    // 在这里你可以访问到更新后的 DOM，但通常不推荐在这里修改状态或执行复杂的 DOM 操作
  },
  methods: {
    handleSuccess(response, file, fileList) {
      this.onSuccess && this.onSuccess(response, file, fileList);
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
              url: item.path || item.url,
              filename: item.name,
              fullPath: item.url
            };
          }
        });
      }
      this.uploadList = oldData;
    }
  }
};
</script>

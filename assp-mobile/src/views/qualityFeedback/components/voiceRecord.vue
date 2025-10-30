<template>
  <op-voice-record
    businessType="qualityFeedback"
    v-model="uploadList"
    :isDelete="true"
    :maxSize="maxSize"
    :maxLength="maxLength"
  ></op-voice-record>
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
      default: 50
    },
    maxLength: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      uploadList: []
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
      } else {
        this.dataInit();
      }
    }
  },
  created() {
    if (this.value) this.dataInit();
  },
  methods: {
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
    }
  }
};
</script>

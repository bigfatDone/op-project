<template>
  <div>
    <el-button type="primary" size="small" @click="viewFile()">{{ labelName }}</el-button>
  </div>
</template>

<script>
import ImagePreview from "@/components/common/ImagePreview";
export default {
  name: "EipImgViewSelector",
  props: {
    labelName: String,
    departmentId: String // 图片url，借字段用
  },
  methods: {
    viewFile() {
      ImagePreview({
        urlList: [this.departmentId]
      });
    }
  }
};
</script>

<style scoped>

</style>

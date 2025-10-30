<template>
  <el-dialog
    width="50%"
    title="查看附件"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-row style="marginTop: 10px;">
      <el-col :span="24">
        <op-file-upload
          appCode="ASSP"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          v-model="attachment"
          :isDelete="false"
          :isUpload="false"
          size="small"
        ></op-file-upload>
      </el-col>
    </el-row>
    <div style="text-align: center;margin-top: 40px;">
      <el-button type="primary" @click="handleClose" size="mini"
        >返回</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: ["attachment"],
  data() {
    return {
      dialogVisible: false
    };
  },
  created() {
    this.dialogVisible = true;
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    }
  }
};
</script>
<style lang="postcss">
.label-style {
  text-align: center;
  margin-top: 15px;
}
</style>

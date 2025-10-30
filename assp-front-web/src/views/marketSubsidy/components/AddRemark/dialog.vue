<template>
  <el-dialog
    width="50%"
    title="提交备注"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-row>
      <el-col :span="24" style="margin-bottom: 15px;">
        请详细描述本次您修改的原因和内容，审批人才能快速完成审批！
      </el-col>
      <el-col :span="24"
        ><el-input
          v-model="remark"
          type="textarea"
          :rows="7"
          maxlength="500"
          show-word-limit
        ></el-input
      ></el-col>
    </el-row>
    <el-row style="marginTop: 10px;">
      <el-col :span="4" class="label-style">
        <div>制度凭证附件：</div>
        <div>（限20个附件）</div>
      </el-col>
      <el-col :span="20">
        <op-file-upload
          appCode="ASSP"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          v-model="attachment"
          :multiple="true"
          size="small"
        ></op-file-upload>
      </el-col>
    </el-row>
    <div style="text-align: center;margin-top: 40px;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确定</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      dialogVisible: true,
      remark: "",
      attachment: []
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      if (!this.remark) {
        this.$message.warning("请输入备注");
        return;
      }
      this.$emit("returnValue", {
        remark: this.remark,
        attachment: JSON.stringify(this.attachment)
      });
      this.handleClose();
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

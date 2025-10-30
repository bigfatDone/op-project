<template>
  <el-dialog
    width="30%"
    title="禁用"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="ruleForm"
      @submit.native.prevent
      class="edit-user"
    >
      <el-form-item label="备注说明" prop="remark" >
        <el-input v-model="form.remark" :rows="4" type="textarea"></el-input>
      </el-form-item>
    </el-form>
    <div style="padding: 10px 20px 20px 80px;">
      禁用后，数据不可恢复，是否确认禁用？
    </div>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >保存</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import UC from "@/api/uc";
export default {
  props: {
    row: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        id: "",
        belongClassifyTypeName: "",
        belongClassifyType: "",
        reviewerAccount: "",
        reviewerName: "",
        specialProjectName: "",
        specialProjectCode: "",
        specialSituationName: "",
        specialSituationCode: "",
        remark: ""
      }
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      this.$emit("returnValue", this.form);
      this.handleClose();
    }
  },
  created() {
    Object.keys(this.form).forEach(key => {
      this.form[key] = this.row[key];
    });
    this.form.status = 0;
  }
};
</script>

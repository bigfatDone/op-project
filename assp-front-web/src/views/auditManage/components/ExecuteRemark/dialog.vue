<template>
  <el-dialog
    width="30%"
    title="生效备注"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="10px"
      ref="form"
      @submit.native.prevent
    >
      <el-form-item prop="remark">
        <el-input
          type="textarea"
          :rows="5"
          placeholder="请输入您增加生效的内容简述····"
          v-model="form.remark"
        >
        </el-input>
      </el-form-item>
    </el-form>
    <div class="tips">
      生效后，将以此版本审计规则排查出异常单据。是否确认生效？
    </div>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >继续生效</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      dialogVisible: true,
      form: {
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
  }
};
</script>

<style lang="scss" scoped>
.tips {
  padding: 0px 10px 10px 5px;
}
</style>

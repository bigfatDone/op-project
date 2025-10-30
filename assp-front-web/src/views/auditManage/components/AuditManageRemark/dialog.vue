<template>
  <el-dialog
    width="30%"
    title="添加备注"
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
          :rows="7"
          placeholder="请添加备注····"
          v-model="form.remark"
        >
        </el-input>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >保存</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import moment from "moment";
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
        remark: "发生的发生的\n"
      }
    };
  },
  mounted() {
    console.log(this.$currentUser.currentUser());
    const txt = `${this.$currentUser.currentUser().fullname} ${moment().format(
      "YYYY-MM-DD HH:mm:ss"
    )}：`;
    this.form.remark = this.row.remark ? this.row.remark + "\n" + txt : txt;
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

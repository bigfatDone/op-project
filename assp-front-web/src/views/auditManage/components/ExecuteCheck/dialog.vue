<template>
  <el-dialog
    width="30%"
    title="系统提示"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <div class="tips">
      请选择排查的办结单据申请日期范围
    </div>
    <el-form
      :model="form"
      label-position="right"
      label-width="80px"
      ref="form"
      @submit.native.prevent
    >
      <el-form-item label="数据范围" prop="time" :show-message="false" required>
        <el-date-picker
          v-model="form.time"
          type="daterange"
          value-format="timestamp"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        >
        </el-date-picker>
      </el-form-item>
    </el-form>
    <div class="tips">
      是否确认执行？
    </div>
    <div style="text-align: center;">
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确定</el-button
      >
      <el-button @click="handleClose" size="mini">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      dialogVisible: true,
      form: {
        time: []
      }
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      if (!this.form.time || this.form.time.length === 0){
        return this.$message.error("请选择排查的办结单据申请日期范围");
      }
      if (this.form.time[1] - this.form.time[0] > 3600 * 1000 * 24 * 60) {
        return this.$message.error("排查的办结单据申请日期范围不能超过60天");
      }
      this.$emit("returnValue", this.form);
      this.handleClose();
    }
  },
  mounted() {
    let startTime = new Date().getTime() - 3600 * 1000 * 24 * 60;
    let endTime = new Date().getTime();
    this.form.time = [startTime, endTime];
  }
};
</script>

<style lang="scss" scoped>
.tips {
  padding: 0px 10px 10px 5px;
}
</style>

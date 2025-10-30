<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="点将单撤销"
    :before-close="dialogCancel"
    append-to-body
    width="700px"
    destroy-on-close
  >
    <el-form class="elFormWarp" ref="form" :model="form">
      <el-form-item label="点将单名称:" label-width="130px">
        {{ projectName }}
      </el-form-item>
      <el-form-item label="请选择撤销原因:" label-width="130px" required>
        <ht-select class="ht" v-model="endReason" :options="reasonList" />
      </el-form-item>
      <el-form-item
        label="其他:"
        label-width="130px"
        required
        v-if="endReason === '其他'"
      >
        <el-input
          v-model="form.endReason"
          type="textarea"
          class="ht"
          placeholder="请输入撤销审批说明"
          :rows="8"
          :maxlength="200"
          show-word-limit
        ></el-input>
      </el-form-item>
    </el-form>
    <div class="tips">
      温馨提示：撤销操作次数过多，将影响后续点将安排！
    </div>
    <div class="dialog-footer" style="text-align: center">
      <el-button type="primary" @click="submitForm('form')">确认撤销</el-button>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";

export default {
  data() {
    return {
      dialogVisible: false,
      projectName: "",
      endReason: "",
      form: {
        taskId: "",
        endReason: "",
        endType: "revoker",
        messageType: "inner"
      },
      reasonList: [
        {
          key: "点将人员个人身体状况无法点将",
          value: "点将人员个人身体状况无法点将"
        },
        {
          key: "点将人员个人请假休息无法点将",
          value: "点将人员个人请假休息无法点将"
        },
        {
          key: "点将人员已被安排区域联动或公司项目临时抽调无法点将",
          value: "点将人员已被安排区域联动或公司项目临时抽调无法点将"
        },
        { key: "点将人员无理由无故拒单", value: "点将人员无理由无故拒单" },
        {
          key: "营销中心干预无法点将该老师",
          value: "营销中心干预无法点将该老师"
        },
        {
          key: "经销商点将日期或点将类型有误",
          value: "经销商点将日期或点将类型有误"
        },
        { key: "其他", value: "其他" }
      ]
    };
  },
  methods: {
    openPage(data) {
      this.projectName = data.SUBJECT_;
      this.endReason = "";
      this.form.taskId = data.bpmTaskId;
      this.form.endReason = "";
      this.dialogVisible = true;
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      let warningText = "请填写撤销原因!";
      if (this.endReason && this.endReason != "其他") {
        warningText = "请选择撤销原因!";
        this.form.endReason = this.endReason;
      }
      if (!this.form.endReason.replace(/\s*/g, "")) {
        this.$message.warning(warningText);
        return;
      }
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .post(
          req.getContext().bpmRunTime + "/runtime/instance/v1/doEndProcess",
          this.form
        )
        .then(res => {
          if (res && res.data && res.data.state) {
            this.$message.success("撤销点将单成功！");
            this.$emit("onRefresh");
            this.dialogCancel();
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>
<style lang="scss" scoped>
div >>> .el-dialog__header {
  display: block !important;
}
.ht {
  width: 460px;
}
.tips {
  color: gray;
  margin-bottom: 20px;
  text-align: center;
}
.elFormWarp {
  margin-bottom: 10px;
  overflow: auto;
}
</style>

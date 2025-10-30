<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="点将单终止"
    :before-close="dialogCancel"
    append-to-body
    width="800px"
    destroy-on-close
  >
    <el-form class="elFormWarp" ref="form" :model="form">
      <el-form-item label="点将单名称:" label-width="150px">
        {{ projectName }}
      </el-form-item>
      <el-form-item label="终止说明:" label-width="150px" required>
        <el-input
          v-model="form.endReason"
          type="textarea"
          class="ht"
          placeholder="请输入终止说明"
          :rows="4"
          :maxlength="200"
          show-word-limit
        ></el-input>
      </el-form-item>
      <el-form-item label="附件:" label-width="150px">
        <p class="tips">
          (支持jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx,pdf,rar,zip格式。单个不能超过20M，限制5个。)
        </p>
        <op-file-upload
          key="uploadfile"
          appCode="ASSP"
          accept="jpg,png,ico,jpeg,doc,docx,xls,xlsx,ppt,pptx,pdf,rar,zip"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          :multiple="true"
          v-model="files"
          :maxLength="5"
          :maxSize="20"
          size="small"
        ></op-file-upload>
      </el-form-item>
    </el-form>
    <div class="dialog-footer" style="text-align: center">
      <el-button @click="dialogCancel" plain>取消</el-button>
      <el-button type="primary" @click="submitForm('form')">确认终止</el-button>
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
      files: [],
      form: {
        taskId: "",
        endReason: "",
        files: "",
        messageType: "inner"
      }
    };
  },
  methods: {
    openPage(data) {
      this.projectName = data.subject;
      this.form = {
        taskId: data.taskId,
        endReason: "",
        files: "",
        messageType: "inner"
      };
      this.files = [];
      this.dialogVisible = true;
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      if (!this.form.endReason.replace(/\s*/g, "")) {
        this.$message.warning("请填写终止说明！");
        return;
      }
      if (this.files && this.files.length)
        this.form.files = JSON.stringify(this.files);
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
            this.$message.success("终止点将单成功！");
            this.$emit("onRefresh");
            this.dialogCancel();
          } else {
            let message =
              res && res.data && res.data.message
                ? res.data.message
                : "终止点将单失败！";
            this.$message.error(message);
          }
        })
        .catch(error => {
          console.log(error);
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
  width: 560px;
}
.tips {
  font-size: 12px;
  color: gray;
  margin: 0;
}
.elFormWarp {
  height: 430px;
  margin-bottom: 10px;
  overflow: auto;
}
</style>

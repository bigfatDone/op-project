<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="项目终止"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="800px"
    destroy-on-close
  >
    <el-form class="elFormWarp" ref="form" :model="form">
      <el-form-item label="项目名称:" label-width="150px">
        {{ projectName }}
      </el-form-item>
      <el-form-item label="终止审批文件:" label-width="150px" required>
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
          v-model="approvalFile"
          :maxLength="5"
          :maxSize="20"
          size="small"
        ></op-file-upload>
      </el-form-item>
      <el-form-item label="终止审批说明:" label-width="150px">
        <ht-input
          v-model="form.description"
          type="textarea"
          class="ht"
          placeholder="请输入终止审批说明"
          :rows="5"
          :maxlength="500"
          show-word-limit
        ></ht-input>
      </el-form-item>
    </el-form>
    <div class="dialog-footer" style="text-align: center">
      <el-button @click="dialogCancel" plain>取消</el-button>
      <el-button type="primary" @click="submitForm('form')">保存</el-button>
    </div>
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import utils from "@/utils.js";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";

export default {
  components: { HtFileUpload },
  data() {
    return {
      dialogVisible: false,
      projectName: "",
      approvalFile: [],
      form: {
        projectInstanceId: "",
        description: "",
        approvalFile: []
      }
    };
  },
  methods: {
    openPage(data, flowType) {
      this.projectName = data.title;
      this.form = {
        projectInstanceId: [data.id],
        description: "",
        approvalFile: ""
      };
      if (flowType == 1) {
        if (!data || !data.flowCOList || !data.flowCOList[0]) {
          this.$message.warning("终止失败，请刷新页面后重新尝试！");
          return;
        }
        this.form.flowId = [data.flowCOList[0].id];
      }
      this.approvalFile = [];
      this.dialogVisible = true;
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      if (!this.approvalFile || !this.approvalFile.length) {
        this.$message.warning("请上传终止审批文件！");
        return;
      }
      this.form.approvalFile = JSON.stringify(this.approvalFile);
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .post("${ssms}/projectInstance/terminate", this.form)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("终止项目成功！");
            this.$emit("refresh");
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

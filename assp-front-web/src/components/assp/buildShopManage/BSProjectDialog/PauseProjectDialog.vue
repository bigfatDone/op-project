<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="项目暂停"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="800px"
    destroy-on-close
  >
    <el-form class="elFormWarp" ref="form" :rules="rules" :model="form">
      <el-form-item label="项目名称:" label-width="150px">
        {{ projectName }}
      </el-form-item>
      <el-form-item
        label="自动恢复时间:"
        prop="autoRecoveryDt"
        label-width="150px"
      >
        <el-date-picker
          class="ht"
          v-model="form.autoRecoveryDt"
          type="datetime"
          size="small"
          :picker-options="pickerOptions"
          value-format="yyyy-MM-dd HH:mm:ss"
          placeholder="选择自动恢复时间"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="暂停原因:" prop="reasons" label-width="150px">
        <ht-select
          class="ht"
          v-model="form.reasons"
          :options="reasonList"
          multiple
        />
      </el-form-item>
      <el-form-item
        label="暂停情况说明:"
        prop="description"
        label-width="150px"
      >
        <ht-input
          v-model="form.description"
          type="textarea"
          class="ht"
          placeholder="请输入暂停情况说明"
          :rows="3"
          :maxlength="500"
          show-word-limit
        ></ht-input>
      </el-form-item>
      <el-form-item label="暂停审批文件:" label-width="150px" required>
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
import form from "@/api/form";

export default {
  components: { HtFileUpload },
  data() {
    var validatePass = (rule, value, callback) => {
      if (value === "" && this.form.reasons.indexOf("其他") != -1) {
        callback(new Error("请输入暂停情况说明"));
      } else {
        callback();
      }
    };
    return {
      dialogVisible: false,
      projectName: "",
      approvalFile: [],
      form: {
        projectInstanceId: "",
        autoRecoveryDt: "",
        reasons: "",
        description: "",
        approvalFile: []
      },
      reasonList: [
        {
          key: "自然灾害：疫情，洪涝、火灾、地震等",
          value: "自然灾害：疫情，洪涝、火灾、地震等"
        },
        { key: "公司原因导致下单晚", value: "公司原因导致下单晚" },
        { key: "经销商和商场产生合同纠纷", value: "经销商和商场产生合同纠纷" },
        { key: "经销商资金不足", value: "经销商资金不足" },
        { key: "经销商为业绩延迟进场", value: "经销商为业绩延迟进场" },
        { key: "店面交付问题", value: "店面交付问题" },
        { key: "施工面积过大或同时施工", value: "施工面积过大或同时施工" },
        {
          key: "公司/ 供应商原因导致物料未到货",
          value: "公司/ 供应商原因导致物料未到货"
        },
        { key: "装企公司延迟进场", value: "装企公司延迟进场" },
        { key: "门头或消防问题", value: "门头或消防问题" },
        { key: "政府或商场不允许施工", value: "政府或商场不允许施工" },
        { key: "原品牌撤场晚", value: "原品牌撤场晚" },
        { key: "其他", value: "其他" }
      ],
      rules: {
        autoRecoveryDt: [
          { required: true, message: "请选择自动恢复时间", trigger: "change" }
        ],
        reasons: [
          { required: true, message: "请选择暂停原因", trigger: "change" }
        ],
        description: [{ validator: validatePass, trigger: "blur" }],
        approvalFile: [
          { required: true, message: "请添加暂停审批文件", trigger: "change" }
        ]
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now();
        }
      }
    };
  },
  methods: {
    openPage(data) {
      const { nodeIds, nodeNames } = this.getNodes(data);
      this.projectName = data.title;
      this.form = {
        projectInstanceId: data.id,
        autoRecoveryDt: "",
        reasons: "",
        description: "",
        approvalFile: [],
        nodeIds: nodeIds,
        nodeNames: nodeNames
      };
      this.approvalFile = [];
      this.dialogVisible = true;
      this.$refs.form && this.$refs.form.resetFields();
    },
    getNodes(item) {
      var nodeIds = [],
        nodeNames = [];
      if (item.flowCOList && item.flowCOList.length) {
        item.flowCOList.forEach(obj => {
          if (obj.nodeCOList && obj.nodeCOList.length) {
            obj.nodeCOList.forEach(tar => {
              nodeIds.push(tar.id);
              nodeNames.push(tar.name);
            });
          }
        });
      }
      return { nodeIds, nodeNames };
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    submitForm() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.handleSubmit();
        } else {
          return false;
        }
      });
    },
    handleSubmit() {
      console.log(this.form);
      if (!this.approvalFile || !this.approvalFile.length) {
        this.$message.warning("请上传暂停审批文件！");
        return;
      }
      this.form.approvalFile = JSON.stringify(this.approvalFile);
      const loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      req
        .post("${ssms}/projectInstance/suspend", this.form)
        .then(res => {
          if (res && res.data && res.data.status) {
            this.$message.success("暂停项目成功！");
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
  height: 525px;
  margin-bottom: 10px;
  overflow: auto;
}
</style>

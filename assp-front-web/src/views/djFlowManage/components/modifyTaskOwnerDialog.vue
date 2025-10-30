<template>
  <el-dialog
    title="更改任务执行人"
    :visible.sync="dialogVisible"
    width="800px"
    appendToBody
    :before-close="closeModify"
    close-on-click-modal
  >
    <el-form
      :model="modifyparam"
      :rules="modifyparamRules"
      ref="modifyForm"
      label-width="100px"
      class="demo-ruleForm"
    >
      <el-form-item label="执行人" prop="names">
        <OpUserSelector
          v-if="modifyPersonType === 'inside'"
          :appendToBody="true"
          v-model="modifyparam.names"
          :config="{
            id: 'modifyparam.userIds',
            account: 'modifyparam.userAccounts'
          }"
          v-form
        ></OpUserSelector>
        <EipMarketUserSelector
          v-else
          @onMarketDjsConfirm="onMarketDjsConfirm"
        ></EipMarketUserSelector>
      </el-form-item>
      <el-form-item label="通知方式" prop="messageType">
        <el-radio-group v-model="modifyparam.messageType">
          <el-radio label="inner">站内消息</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="通知内容" prop="cause">
        <el-input type="textarea" v-model="modifyparam.cause"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitModify()">确定</el-button>
        <el-button @click="closeModify">取消</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script>
import EipMarketUserSelector from "@/components/eipControl/selector/EipMarketUserSelector.vue";
import req from "@/request.js";
export default {
  components: {
    EipMarketUserSelector
  },
  props: {
    refresh: {
      type: Function,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: false,
      modifyPersonType: "",
      modifyparam: {
        taskId: "",
        userIds: "",
        names: "",
        userAccounts: "",
        messageType: "inner",
        cause: ""
      },
      modifyparamRules: {
        names: [{ required: true, message: "请选择执行人", trigger: "change" }],
        messageType: [
          { required: true, message: "请选择通知方式", trigger: "change" }
        ],
        cause: [
          { required: true, message: "请输入通知内容", trigger: "change" }
        ]
      }
    };
  },
  methods: {
    openPage(id, personType) {
      this.modifyparam.taskId = id;
      this.modifyPersonType = personType;
      this.dialogVisible = true;
    },
    closeModify() {
      this.$refs.modifyForm.resetFields();
      this.dialogVisible = false;
    },
    submitModify() {
      this.$refs.modifyForm.validate(valid => {
        if (valid) {
          this.ajaxModify();
        } else {
          return false;
        }
      });
    },
    ajaxModify() {
      const loading = this.$loading({
        lock: true,
        text: "更改任务执行人...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const ajaxParams = Object.assign({}, this.modifyparam);
      ajaxParams.userIds = ajaxParams.userIds.split(",");
      req
        .post("${bpmRunTime}/runtime/task/v1/setTaskExecutors", ajaxParams)
        .then(result => {
          const res = result.data;
          if (res.state) {
            this.$message.success(res.message);
            this.closeModify();
            this.refresh();
          } else {
            this.$message(res.message);
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    onMarketDjsConfirm(data) {
      let userIdArr = data.map(item => {
        return item.id;
      });
      let userNameArr = data.map(item => {
        return item.name;
      });
      let accountArr = data.map(item => {
        return item.account;
      });
      this.modifyparam.userIds = userIdArr.join(",");
      this.modifyparam.names = userNameArr.join(",");
      this.modifyparam.userAccounts = accountArr.join(",");
    }
  }
};
</script>

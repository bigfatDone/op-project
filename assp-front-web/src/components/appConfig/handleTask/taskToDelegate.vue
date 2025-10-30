<template>
  <el-dialog
    title="转办任务"
    :visible.sync="modifyTaskOwnerDialog"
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
      <el-form-item label="转办类型">
        <el-radio v-model="modifyPersonType" label="inside">集团</el-radio>
        <el-radio v-model="modifyPersonType" label="outside">经销商</el-radio>
      </el-form-item>
      <el-form-item label="转办人员" prop="userName">
        <OpUserSelector
          v-if="modifyPersonType === 'inside'"
          :appendToBody="true"
          v-model="modifyparam.userName"
          :config="{ id: 'modifyparam.userId' }"
          v-form
        ></OpUserSelector>
        <EipMarketUserSelector
          v-else
          @onMarketDjsConfirm="onMarketDjsConfirm"
        ></EipMarketUserSelector>
      </el-form-item>
      <el-form-item label="转办说明" prop="cause">
        <el-input
          type="textarea"
          v-model="modifyparam.cause"
          maxlength="300"
          show-word-limit
          :rows="5"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitModify()">确定</el-button>
        <el-button @click="closeModify">取消</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import EipMarketUserSelector from "@/components/eipControl/selector/EipMarketUserSelector.vue";

export default {
  name: "taskToDelegate",
  props: ["taskId"],
  components: { EipUserSelector, EipMarketUserSelector },
  data() {
    return {
      modifyTaskOwnerDialog: false,
      modifyPersonType: "inside",
      modifyparam: {
        userId: "",
        userName: "",
        cause: ""
      },
      modifyparamRules: {
        userName: [
          { required: true, message: "请选择执行人", trigger: "change" }
        ]
      }
    };
  },
  watch: {
    "modifyparam.userName": {
      handler(nval, oval) {
        if ((!nval || !oval) && nval != oval) {
          this.$refs.modifyForm.validate(valid => {});
        }
      },
      deep: true
    },
    modifyPersonType(nval, oval) {
      if (nval != oval) {
        this.modifyparam.userId = "";
        this.modifyparam.userName = "";
      }
    }
  },
  methods: {
    openPage() {
      this.modifyTaskOwnerDialog = true;
    },
    onMarketDjsConfirm(data) {
      let userIdArr = data.map(item => {
        return item.id;
      });
      let userNameArr = data.map(item => {
        return item.name;
      });
      this.modifyparam.userId = userIdArr.join(",");
      this.modifyparam.userName = userNameArr.join(",");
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
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const userIds = this.modifyparam.userId.split(",");
      const userNames = this.modifyparam.userName.split(",");
      var params = {
        taskId: this.taskId,
        users: [],
        messageType: "inner",
        cause: this.modifyparam.cause,
        operationType: "TRANSFER_TASK_OWNER"
      };
      userIds.forEach((item, index) => {
        params.users.push({ userId: item, userName: userNames[index] });
      });
      this.$http
        .post("${ssms}/projectTask/modifyTaskOwner", params)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.$message.success("转办成功!");
            this.closeModify();
            this.$router.go(-1);
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    closeModify() {
      this.modifyTaskOwnerDialog = false;
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-dialog__footer {
  padding: 10px 20px;
  padding-top: 10px;
  text-align: right;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
}

.form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.form-table th {
  text-align: right;
  color: #666;
}

.form-table th > span {
  color: #f00;
}

.form-table th, .form-table td {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

.xh-star {
  color: red;
}
</style>

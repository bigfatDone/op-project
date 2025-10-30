<template>
  <el-dialog
    title="征询设置"
    :visible.sync="inquDialog"
    :close-on-click-modal="false"
  >
    <table cellspacing="0" cellpadding="0" border="0" class="form-table">
      <tbody>
        <tr>
          <th style="width: 100px;">
            <span class="xh-star">*</span>征询人员：
          </th>
          <td>
            <op-user-selector
              class="user-selector"
              v-model="user.name"
              :append-to-body="true"
              checked-status-key="id"
              single
              :config="{ id: 'user.id', account: 'user.account' }"
              @onConfirm="onConfirm"
            />
          </td>
        </tr>
        <tr>
          <th style="width: 100px;">
            <span class="xh-star">*</span>征询说明：
          </th>
          <td colspan="3"><OpinionText ref="opinionText" /></td>
        </tr>
        <tr>
          <th style="width: 100px;">附件上传：</th>
          <td colspan="3"><FileUpload ref="fileUpload" /></td>
        </tr>
      </tbody>
    </table>
    <div slot="footer" class="dialog-footer">
      <el-button type="primary" @click="confirm" size="small">确 定</el-button>
      <el-button @click="cancel" size="small">取 消</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { mapState, mapActions } from "vuex";
import OpinionText from "@/components/common/opinionText.vue";
import FileUpload from "@/components/common/fileUpload.vue";
import HtUserSelector from "@/components/control/HtUserSelector.vue";
import { Message } from "element-ui";
import utils from "@/utils.js";

export default {
  name: "taskToInqu",
  props: ["taskId"],
  components: { OpinionText, FileUpload, HtUserSelector },
  data() {
    return {
      inquDialog: false,
      user: {
        name: "",
        id: "",
        account: ""
      },
      token: utils.getUrlKey("token")
    };
  },
  methods: {
    onConfirm(user) {
      if (user && user.length > 0) {
        this.user.name = user[0].name;
        this.user.id = user[0].id;
        this.user.account = user[0].account;
      } else {
        for (let key in this.user) {
          this.user[key] = "";
        }
      }
    },
    //鼠标点击页面其他其他位置不关闭弹框
    handleClose(done) {
      this.inquDialog = true;
    },
    //取消
    cancel() {
      this.inquDialog = false;
    },
    //确认
    confirm() {
      if (this.user.id == "" || this.user.id == null) {
        Message.warning("请选择征询人员");
        return;
      } else if (this.$refs.opinionText.getOpinion() == "") {
        Message.warning("请填写征询说明");
        return;
      }
      let userId = "";
      userId = this.user.id;
      let files = "";
      if (this.$refs.fileUpload.getFiles() != "") {
        files = JSON.stringify(this.$refs.fileUpload.getFiles());
      }
      let data = {
        taskId: this.taskId,
        opinion: this.$refs.opinionText.getOpinion(),
        userIds: userId,
        action: "back",
        files: files
      };
      this.$store.dispatch("storeProcess/taskToInqu", data).then(() => {
        this.inquDialog = false;
        if (this.token != null) {
          window.close();
        } else {
          this.$router.go(-1);
        }
      });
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
.user-selector ::v-deep .placeholder {
  padding: 5px;
}
</style>

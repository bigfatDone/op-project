<template>
  <el-dialog
    :title="title"
    width="60%"
    :visible.sync="rejectDialog"
    :close-on-click-modal="false"
    :append-to-body="true"
    :before-close="cancel"
  >
    <table
      v-loading.fullscreen.lock="fullscreenLoading"
      cellspacing="0"
      cellpadding="0"
      border="0"
      class="form-table"
    >
      <tbody>
        <tr>
          <th style="width: 140px;">
            <span class="xh-star">*</span>驳回方式：
          </th>
          <td style="height: 50px;line-height: 25px;">
            <el-radio
              v-model="radio"
              label="backToStart"
              @change="rejectModeClick"
              v-show="rejectConf.canRejectToStart"
              >驳回发起人</el-radio
            >
            <el-radio
              v-model="radio"
              label="rejectPre"
              @change="rejectModeClick"
              v-show="rejectConf.canRejectPreAct"
              >驳回上一步</el-radio
            >
            <el-radio
              v-model="radio"
              label="reject"
              @change="rejectModeClick"
              v-show="rejectConf.canRejectToAnyNode"
              >驳回指定节点</el-radio
            >&nbsp;&nbsp;&nbsp;&nbsp;
            <el-select
              style="width: 130px;"
              size="mini"
              v-show="isNode && rejectConf.canRejectToAnyNode"
              v-model="nodeId"
              placeholder="请选择"
            >
              <el-option
                v-for="bpmExeStack in bpmExeStacksUserNode"
                :key="bpmExeStack.nodeId"
                :label="bpmExeStack.name"
                :value="bpmExeStack.nodeId"
              ></el-option>
            </el-select>
          </td>
        </tr>
        <tr>
          <th style="width: 140px;">
            <span class="xh-star">*</span>驳回重提模式：
          </th>
          <td>
            <el-radio
              v-if="!rejectConf.inGateway"
              v-model="backHandMode"
              label="normal"
              >重新审批</el-radio
            >
            <el-radio
              v-if="extraConfig.showBackCurrentNode"
              v-model="backHandMode"
              label="direct"
              >回到本节点</el-radio
            >
            <span v-show="rejectConf.inGateway" class="xh-star"
              >(网关内驳回只能回到本节点)</span
            >
          </td>
        </tr>

        <tr v-show="!opinion">
          <th style="width: 140px;">
            <span class="xh-star">*</span>驳回意见：
          </th>
          <td colspan="3"><OpinionText ref="opinionText" :text="opinion" /></td>
        </tr>
        <tr>
          <th style="width: 140px;">附件上传：</th>
          <td colspan="3">
            <FileUpload ref="fileUpload" uploadType="flowFile" />
          </td>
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
import { Message } from "element-ui";
import OpinionText from "@/components/common/opinionText.vue";
import FileUpload from "@/components/common/fileUpload.vue";
import utils from "@/utils.js";

export default {
  name: "taskToReject",
  props: ["taskId", "leaderId", "opinion", "extraConfig"],
  components: { OpinionText, FileUpload },
  data() {
    return {
      rejectDialog: false,
      radio: "backToStart",
      nodeId: "",
      isNode: false,
      backHandMode: "normal",
      token: utils.getUrlKey("token"),
      bpmExeStacksUserNode: [],
      rejectConf: {},
      isSameNode: true,
      title: "驳回",
      fullscreenLoading: true
    };
  },
  computed: {},
  watch: {
    backHandMode: function(n, o) {
      if (!this.isSameNode) {
        if (n == "normal") {
          this.bpmExeStacksUserNode = this.rejectConf.bpmExeStacksGoMapUserNode;
        } else {
          this.bpmExeStacksUserNode = this.rejectConf.bpmExeStacksUserNode;
        }
      }
    }
  },
  methods: {
    //选择驳回的任务节点
    rejectModeClick(value) {
      if (value == "reject") {
        this.isNode = true;
      } else {
        this.isNode = false;
      }
    },
    //鼠标点击页面其他其他位置不关闭弹框
    handleClose(done) {
      this.rejectDialog = true;
    },
    //打开驳回设置页面
    handleOpen() {
      let data = { taskId: this.taskId, backModel: "reject" };
      let this_ = this;
      this.$store
        .dispatch("storeProcess/taskToReject", data)
        .then(function(resp) {
          this_.rejectConf = resp;
          let directNodeIds = [];
          resp.bpmExeStacksUserNode.forEach(element => {
            directNodeIds.push(element.nodeId);
          });
          if (resp.bpmExeStacksGoMapUserNode) {
            resp.bpmExeStacksGoMapUserNode.forEach(element => {
              if (
                directNodeIds.indexOf(element.nodeId) < 0 &&
                this_.isSameNode
              ) {
                this_.isSameNode = false;
              }
            });
          }
          if (resp.inGateway) {
            this_.backHandMode = "direct";
          }
          this_.bpmExeStacksUserNode = resp.bpmExeStacksUserNode;
          if (this_.rejectConf.canRejectToStart) {
            this_.radio = "backToStart";
          }
          if (this_.rejectConf.canRejectPreAct) {
            this_.radio = "rejectPre";
          }
          if (this_.rejectConf.canRejectToAnyNode) {
            this_.radio = "reject";
            this_.isNode = true;
          }

          // 只有驳回发起人的情况
          if (
            this_.rejectConf.canRejectToStart &&
            !this_.rejectConf.canRejectPreAct &&
            !this_.rejectConf.canRejectToAnyNode
          ) {
            this_.messgeConfirm("驳回发起人");
            this_.fullscreenLoading = false;
            return;
          }
          // 只有驳回上一步的情况
          if (
            !this_.rejectConf.canRejectToStart &&
            this_.rejectConf.canRejectPreAct &&
            !this_.rejectConf.canRejectToAnyNode
          ) {
            this_.messgeConfirm("驳回上一步");
            this_.fullscreenLoading = false;
            return;
          }

          // 只有驳回指定节点的情况并且指定节点只有一个
          if (
            !this_.rejectConf.canRejectToStart &&
            !this_.rejectConf.canRejectPreAct &&
            this_.rejectConf.canRejectToAnyNode &&
            this_.bpmExeStacksUserNode.length == 1
          ) {
            this_.nodeId = this_.bpmExeStacksUserNode[0].nodeId;
            this_.messgeConfirm(
              "驳回到[" + this_.bpmExeStacksUserNode[0].name + "]节点"
            );
            this_.fullscreenLoading = false;
            return;
          }

          this_.title = "驳回设置";
          this_.rejectDialog = true;
          this_.fullscreenLoading = false;
        });
    },
    //取消
    cancel() {
      this.rejectDialog = false;
      this.$loading().close();
    },
    messgeConfirm(msg) {
      this.$confirm("是否确定" + msg + "?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.confirm();
        })
        .catch(() => {
          this.cancel();
        });
    },
    //确认
    confirm() {
      if (this.radio == "reject" && this.nodeId == "") {
        Message.warning("请选择驳回节点");
        return;
      }
      if (
        !this.opinion &&
        this.$refs.opinionText &&
        this.$refs.opinionText.getOpinion() == ""
      ) {
        Message.warning("请填写驳回意见");
        return;
      } else if (!this.opinion && !this.$refs.opinionText) {
        Message.warning("请填写驳回意见");
        return;
      }
      if (this.radio == "rejectPre") {
        this.nodeId = "";
      }
      let files = "";
      if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        files = JSON.stringify(this.$refs.fileUpload.getFiles());
      }

      let data = {
        taskId: this.taskId,
        actionName: this.radio == "rejectPre" ? "reject" : this.radio,
        backHandMode: this.backHandMode,
        opinion:
          this.opinion ||
          (this.$refs.opinionText && this.$refs.opinionText.getOpinion()),
        destination: this.nodeId,
        agentLeaderId: this.leaderId,
        files: files
      };

      if (window.urgentStateValue) {
        data.urgentStateValue = window.urgentStateValue;
      }
      let this_ = this;
      utils.getOnlineFormData(false).then(
        formDataStr => {
          data.data = Base64.encode(formDataStr);
          this_.$loading({ fullscreen: true });
          this_.$store
            .dispatch("storeProcess/rejectComplete", data)
            .then(res => {
              this_.$loading().close();
              this_.rejectDialog = false;
              if (res.code === "210004" && res.showPersonSelection) {
                // 驳回时离职弹窗选人
                let afterNodeValue = res.value;
                this.$emit("dimission", afterNodeValue, data, formDataStr);
                // this.showPersonSelection(afterNodeValue, data, formDataStr);
              } else {
                if (this_.token != null) {
                  window.close();
                } else {
                  this_.$router.go(-1);
                }
              }
            })
            .finally(() => {
              this_.$loading().close();
            });
        },
        reason => {
          this_.cancel();
          if (reason == 3) {
            this_.$message.warning("请正确的填写表单内容.");
          }
          if (reason == 1) {
            this_.$message.warning("未获取到表单信息.");
          } else if (reason == 5) {
            this_.$message.warning("处理业务数据超时！");
          }
        }
      );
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

<template>
  <ht-sidebar-dialog
    :visible="rejectDialog"
    title="驳回设置"
    :close-on-click-modal="false"
    :before-close="cancel"
    append-to-body
    class="dialog-body"
    width="100%"
  >
    <div :style="this.style">
      <van-form @submit="confirm">
        <div class="title-divider"><span>驳回方式：</span></div>

        <van-field name="radio">
          <template #input>
            <van-radio-group
              v-model="radio"
              @change="rejectModeClick"
              icon-size="22"
            >
              <van-radio v-show="rejectConf.canRejectToStart" name="backToStart"
                >驳回发起人</van-radio
              >
              <van-radio v-show="rejectConf.canRejectPreAct" name="rejectPre"
                >驳回上一步</van-radio
              >
              <van-radio v-show="rejectConf.canRejectToAnyNode" name="reject"
                >驳回指定节点</van-radio
              >
            </van-radio-group>
          </template>
        </van-field>

        <div
          class="title-divider"
          v-show="isNode && rejectConf.canRejectToAnyNode"
        >
          <span>选择驳回节点：</span>
        </div>

        <van-field
          name="radio"
          v-show="isNode && rejectConf.canRejectToAnyNode"
        >
          <template #input>
            <el-select
              style="width: 80%;"
              size="medium"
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
          </template>
        </van-field>

        <div class="title-divider"><span>驳回重提模式：</span></div>

        <van-field name="radio">
          <template #input>
            <van-radio-group
              v-model="backHandMode"
              icon-size="22"
              direction="horizontal"
            >
              <van-radio v-if="!rejectConf.inGateway" name="normal"
                >重新审批</van-radio
              >
              <van-radio name="direct" v-if="extraConfig.showBackCurrentNode"
                >回到本节点</van-radio
              >
              <span v-show="rejectConf.inGateway" class="xh-star"
                >(网关内驳回只能回到本节点)</span
              >
            </van-radio-group>
          </template>
        </van-field>

        <div class="title-divider"><span>驳回意见：</span></div>
        <div class="opinion-text">
          <OpinionText :text="opinion" ref="opinionText" />
        </div>
      </van-form>

      <div class="ht-dialog-footer">
        <van-grid clickable :column-num="2">
          <van-grid-item icon="passed" @click="confirm" text="确 认" />
          <van-grid-item icon="close" @click="cancel" text="取 消" />
        </van-grid>
      </div>
    </div>
  </ht-sidebar-dialog>
</template>

<script>
import flow from "@/api/flow.js";
import { Notify, Form, Field, Radio, RadioGroup, Divider, Dialog } from "vant";
import OpinionText from "@/components/flow/task/OpinionText.vue";
import utils from "@/utils.js";

export default {
  name: "taskToReject",
  props: ["taskId", "leaderId", "opinion", "extraConfig"],
  components: {
    [Form.name]: Form,
    [Field.name]: Field,
    [Radio.name]: Radio,
    [RadioGroup.name]: RadioGroup,
    [Divider.name]: Divider,
    OpinionText
  },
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
      style: "",
      title: "驳回",
      fullscreenLoading: true,
      backNodes: []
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
    handleOpen(opinion) {
      if (opinion) {
        this.opinion = opinion;
      }
      let data = { taskId: this.taskId, backModel: "reject" };
      let this_ = this;
      this.backNodes = [];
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
            const anyNodes = this_.rejectConf.bpmExeStacksUserNode;
            for (let i = 0; i < anyNodes.length; i++) {
              this_.backNodes.push({
                text: anyNodes[i].name,
                value: anyNodes[i].nodeId
              });
            }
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
    },
    messgeConfirm(msg) {
      Dialog.confirm({
        title: "提示",
        message: "确认" + msg + "?"
      }).then(() => {
        this.confirm();
      });
    },
    //确认
    confirm() {
      if (this.radio == "reject" && this.nodeId == "") {
        Notify({
          type: "warning",
          message: "请选择驳回节点"
        });
        return;
      }
      if (!this.opinion && this.$refs.opinionText.getOpinion() == "") {
        Notify({
          type: "warning",
          message: "请填写驳回意见"
        });
        return;
      }
      if (this.radio == "rejectPre") {
        this.nodeId = "";
      }
      let files = "";
      let data = {
        taskId: this.taskId,
        actionName: this.radio == "rejectPre" ? "reject" : this.radio,
        backHandMode: this.backHandMode,
        opinion: this.opinion || this.$refs.opinionText.getOpinion(),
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
          this.$loading({ fullscreen: true });
          this_.$store
            .dispatch("storeProcess/rejectComplete", data)
            .then(res => {
              this.$loading().close();
              this_.rejectDialog = false;
              if (res.code === "210004" && res.showPersonSelection) {
                // 驳回时离职弹窗选人
                let afterNodeValue = res.value;
                this.$emit("dimission", afterNodeValue, data, formDataStr);
              } else {
                if (this_.token != null) {
                  window.close();
                } else {
                  this_.$router.go(-1);
                }
              }
            });
        },
        reason => {
          if (reason == 1) {
            Notify({
              type: "warning",
              message: "未获取到表单信息."
            });
          } else if (reason == 5) {
            Notify({
              type: "warning",
              message: "处理业务数据超时！"
            });
          }
        }
      );
    }
  }
};
</script>

<style lang="scss" scoped>
>>> .el-dialog__header {
  padding: 10px 20px;
  background: #f8f8f8;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}
>>> .el-dialog__headerbtn {
  top: 12px;
}
.ht-dialog-footer {
  height: 45px;
  position: fixed;
  bottom: 0;
  width: 100%;
}

div >>> .van-grid-item__icon {
  font-size: 15px !important;
}

div >>> .van-grid-item__content {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  height: 45px;
  padding: 16px 8px;
  background-color: #f5f5f5 !important;
}

.title-divider {
  margin: 0;
  padding: 10px 10px 10px;
  color: rgba(69, 90, 100, 0.6);
  font-weight: normal;
  font-size: 14px;
  line-height: 16px;
  background: #f7f8fa;
}
.footer {
  height: 45px;
  position: fixed;
  bottom: 0;
  width: 100%;
}
.xh-star {
  color: red;
}
.van-radio-group .van-radio {
  margin-bottom: 5px;
}

div >>> .el-dialog .el-dialog__body {
  padding: 0px;
  height: calc(100% - 115px);
}

.opinion-text {
  padding: 5px;
}
>>> .el-col-2 {
  width: 14.33333%;
}
>>> .el-col-22 {
  width: 85.66667%;
}
</style>

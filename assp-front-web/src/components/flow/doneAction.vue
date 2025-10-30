<template>
  <div>
    <div
      class="btn_region"
      v-if="
        status != 'COPYTO' &&
          status != 'FOLLOW' &&
          (type != undefined || taskId != undefined)
      "
    >
      <div class="btn_region_in">
        <br />
        <div class="action-container"><span>操作区域</span></div>
        <div>
          <table style="width:100%;">
            <tbody>
              <tr>
                <td class="region">审批节点：</td>
                <td width="90%" class="action-group action-btn">
                  <el-radio
                    v-for="op in opinionList"
                    :key="op.taskKey"
                    v-model="selectNodeId"
                    :label="op.taskKey"
                    >{{ op.taskName }}</el-radio
                  >
                </td>
              </tr>
              <tr
                v-if="
                  opinionMap[selectNodeId] && opinionMap[selectNodeId].revoke
                "
              >
                <td></td>
                <td width="90%" class="action-group action-btn">
                  <el-button
                    type="danger"
                    @click="handleRevoke"
                    size="small"
                    :disabled="disabled"
                    >撤 回</el-button
                  >
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <el-dialog
      title="撤回"
      :visible.sync="dialogFormVisible"
      :close-on-click-modal="false"
      width="28%"
    >
      <el-container v-if="isShowInApprovalSignLine">
        <el-header style="text-align: left; font-size: 12px">
          <span>从以下人员中撤回工作项</span>
        </el-header>
        <el-main>
          <el-checkbox-group v-model="inApprovalTaskIds">
            <span v-for="(taskSign, index) in taskSignLines" :key="index">
              <el-checkbox
                :label="taskSign.taskId"
                :disabled="taskSign.status != 'inApproval' || taskSign.read"
                v-if="taskSign.status != 'withdrawalOfApproval'"
                >{{ taskSign.executor | executorFormat }}</el-checkbox
              >
              <br />
            </span>
          </el-checkbox-group>
        </el-main>
      </el-container>

      <div v-else><h1>是否撤回？</h1></div>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveRevoke" size="small"
          >确 定</el-button
        >
        <el-button @click="exitRevoke" size="small">取 消</el-button>
      </div>
    </el-dialog>
    <DoneFormContent
      v-if="opinionMap[selectNodeId]"
      :instId="instId"
      :nodeId="selectNodeId"
      :taskId="opinionMap[selectNodeId].taskId"
      :pData="opinionMap[selectNodeId].formData"
    />
    <!-- <FormContent
				ref="formContent"
				:instId="instId"
				:taskId="taskId"
				:type="type"
				:leaderId="leaderId"
		/> -->
    <ProcessRecord :instId="instId" />
    <!-- 流程图 -->
    <ImageBpm :instId="instId" />
  </div>
</template>
<script>
import ProcessRecord from "@/components/flow/processRecord.vue";
import ImageBpm from "@/components/flow/imageBpm.vue";
import DoneFormContent from "@/components/flow/doneFormContent.vue";
import OpinionText from "@/components/common/opinionText.vue";
import FileUpload from "@/components/common/fileUpload.vue";
import { mapState } from "vuex";
import { Message } from "element-ui";
import TaskToReject from "@/components/flow/task/taskToReject.vue";
import TaskToDelegate from "@/components/flow/task/taskToDelegate.vue";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import TaskToInqu from "@/components/flow/task/taskToInqu.vue";
import TaskToEndProcess from "@/components/flow/task/taskToEndProcess.vue";
import utils from "@/utils.js";
import { Base64 } from "js-base64";
import FormContent from "@/components/flow/formContent.vue";

export default {
  components: {
    ImageBpm,
    ProcessRecord,
    DoneFormContent,
    OpinionText,
    FileUpload,
    TaskToReject,
    TaskToDelegate,
    TaskToCopyTo,
    TaskToInqu,
    TaskToEndProcess,
    FormContent
  },
  props: [
    "instId",
    "type",
    "taskId",
    "defId",
    "status",
    "choiceExcutor",
    "jumpType",
    "instStatus",
    "leaderId"
  ],
  data() {
    return {
      dialogFormVisible: false,
      dailogTitle: "",
      opinion: "撤回",
      isHand: "",
      state: "",
      canLock: "",
      formData: "",
      actionName: "",
      text: "",
      disabled: false,
      btnAilas: "", //选择的按钮
      token: utils.getUrlKey("token"),
      opinionMap: {},
      opinionList: [],
      selectNodeId: "",
      inApprovalTaskIds: [],
      taskSignLines: []
    };
  },
  watch: {},
  computed: mapState({
    rowsBtn: state => state.storeProcess.rowsBtn,
    isShowInApprovalSignLine: function() {
      let curOpinion = this.opinionMap[this.selectNodeId];
      if (
        curOpinion &&
        curOpinion.signLineRevoke &&
        curOpinion.inApprovalSignLine
      ) {
        return true;
      }
      return false;
    }
  }),
  mounted() {
    //单选操作按钮默认选择第一个
    if (this.rowsBtn.length > 0 && this.canLock != 1) {
      this.btnAilas = this.rowsBtn[0].alias;
    } else if (this.rowsBtn.length == 0 && this.canLock != 1) {
      if (this.type == "done" || this.type == "request") {
        this.btnAilas = "handleRevoke";
      } else if (this.type == "read") {
        this.btnAilas = "handleRead";
      }
    }
  },
  methods: {
    //获取当前任务节点
    getSelectNodeId() {
      return this.selectNodeId;
    },
    //撤回到上一个节点
    handleRevoke() {
      let curOpinion = this.opinionMap[this.selectNodeId];
      if (
        curOpinion &&
        curOpinion.signLineRevoke &&
        curOpinion.inApprovalSignLine
      ) {
        let data = {
          instanceId: this.instId,
          nodeId: curOpinion.taskKey,
          taskId: curOpinion.taskId
        };
        this.$store
          .dispatch("storeProcess/getSignLinesInstIdNodeId", data)
          .then(data => {
            this.taskSignLines = data;
          });
      }
      this.dialogFormVisible = true;
    },
    saveRevoke() {
      /*if(this.opinion==""){
        this.$message.warning("请填写撤回意见");
    		return false;
      }*/
      let curOpinion = this.opinionMap[this.selectNodeId];
      let data = {
        instanceId: this.instId,
        isHandRevoke: true,
        cause: this.opinion,
        taskId: curOpinion.taskId,
        revokeNodeId: this.selectNodeId
      };
      //正常撤回
      let revokeUrl = "storeProcess/revokeInstance";
      //并行审批任务撤回
      if (
        curOpinion.opinionStatus == "approveLineAgree" ||
        curOpinion.opinionStatus == "approveLineing"
      ) {
        revokeUrl = "storeProcess/revokeTrans";
        data = {
          parentTaskId: curOpinion.parentTaskId
            ? curOpinion.parentTaskId
            : curOpinion.taskId,
          taskId: curOpinion.taskId,
          cause: this.opinion
        };
      }
      //顺序签署撤回
      if (
        curOpinion.opinionStatus == "signSequenceAgree" ||
        curOpinion.opinionStatus == "signSequenceing"
      ) {
        revokeUrl = "storeProcess/revokeSignSequence";
        data = {
          ...data,
          taskId: curOpinion.taskId,
          nodeId: curOpinion.taskKey
        };
      }
      //并行签署撤回
      if (
        curOpinion.opinionStatus == "signLineAgree" ||
        curOpinion.opinionStatus == "signLineing" ||
        curOpinion.opinionStatus == "signLineRetracted"
      ) {
        revokeUrl = "storeProcess/revokeSignLine";
        data = {
          ...data,
          taskId: curOpinion.taskId,
          nodeId: curOpinion.taskKey,
          inApprovalTaskIds: this.inApprovalTaskIds.join(",")
        };
      }
      this.$loading({ fullscreen: true });
      this.$store.dispatch(revokeUrl, data).then(() => {
        this.$loading().close();
        this.dialogFormVisible = false;
        this.opinion = "";
        // this.reload();
        if (this.token != null) {
          window.close();
        } else {
          this.$router.go(-1);
        }
      });
    },
    exitRevoke() {
      this.dialogFormVisible = false;
      this.opinion = "";
    }
  },
  created() {
    let queryFilter = {};
    let pageBean = { pageBean: this.pagination };
    let querys = [
      {
        property: "wfInst.id_",
        value: this.instId,
        group: "typeId",
        operation: "IN",
        relation: "AND"
      }
    ];
    queryFilter = { pageBean: this.pagination, querys };
    let _this = this;
    this.$store
      .dispatch("storeProcess/getDoneByInstId", queryFilter)
      .then(data => {
        if (data.data && data.data.rows) {
          data.data.rows.forEach(opinion => {
            if (
              opinion.opinionStatus != "skip" &&
              opinion.opinionStatus != "revoker" &&
              opinion.opinionStatus != "end" &&
              !_this.opinionMap[opinion.taskKey] &&
              opinion.opinionStatus != "awaiting_check" &&
              opinion.opinionStatus != "copyto" &&
              opinion.opinionStatus != "copyto_reply"
            ) {
              if (opinion.formData) {
                opinion.formData = JSON.parse(Base64.decode(opinion.formData));
              }
              _this.opinionMap[opinion.taskKey] = opinion;
              _this.opinionList.push(opinion);
            }
          });
          _this.selectNodeId = _this.opinionList[0].taskKey;
        }
      });
  },
  filters: {
    executorFormat: function(value) {
      let obj = JSON.parse(value);
      return obj.name + "  " + obj.account + "  " + obj.orgName;
    }
  }
};
</script>

<style lang="stylus" scoped>
.action-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.action-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.action-content {
  padding: 20px 0;
}

.action-group {
  padding-top: 10px;
}

.action-btn {
  float: left;
  padding-right: 5px;
}
.btn_region{
   /* position: fixed;
    width: 100%;
    left: -10px;
    top: 98px;
    z-index: 100;*/
}
.btn_region_in{
  width:1320px;
  background-color: #fff;
}
.region{
  padding-top: 10px;
}
.el-header {
    background-color: #B3C0D1;
    color: #333;
    line-height: 30px;
		height: 30px!important;
		margin-top: -40px;
  }
</style>

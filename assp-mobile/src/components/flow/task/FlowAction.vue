<template>
  <div>
    <!-- 意见输入 -->
    <OpinionText :text="text" ref="opinionText" @getOpinion="getOpinion" />
    <table style="width:100%;">
      <tbody>
        <tr
          v-if="
            status != 'COMMU' &&
              status != 'TRANSFORMEDINQU' &&
              type != 'done' &&
              type != 'request' &&
              type != 'read'
          "
        >
          <td
            class="action-group action-btn"
            style="padding-bottom:7px;padding-top:7px;"
          >
            <div
              class="action-btn"
              v-for="(item, index) in rowsBtn"
              :key="index"
            >
              <!-- 无强制签收配置  且有签收按钮-->
              <div
                v-if="item.isLock == false && (canLock == 3 || canLock == 1)"
              >
                <el-row class="action-btn" v-if="item.alias == 'saveDraft'">
                  <el-radio v-model="btnAilas" label="saveDraft">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agree'">
                  <el-radio v-model="btnAilas" label="agree">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agreeTrans'">
                  <el-radio v-model="btnAilas" label="agreeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'opposeTrans'">
                  <el-radio v-model="btnAilas" label="opposeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'inqu'">
                  <el-radio v-model="btnAilas" label="inqu">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'addSign'">
                  <el-radio v-model="btnAilas" label="addSign">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'delegate'">
                  <el-radio v-model="btnAilas" label="delegate">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'startTrans'">
                  <el-radio v-model="btnAilas" label="startTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'taskDelay'">
                  <el-radio v-model="btnAilas" label="taskDelay">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'reject'">
                  <el-radio v-model="btnAilas" label="reject">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'endProcess'">
                  <el-radio v-model="btnAilas" label="endProcess">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'oppose'">
                  <el-radio v-model="btnAilas" label="oppose">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row
                  class="action-btn"
                  v-if="item.alias == 'lockUnlock' && canLock == 1"
                >
                  <el-radio v-model="btnAilas" label="lockUnlock"
                    >签收</el-radio
                  >
                </el-row>
              </div>
              <!-- 有强制签收配置  且无签收-->
              <div v-else-if="item.isLock == true && canLock == 1">
                <el-row
                  class="action-btn"
                  v-if="item.alias == 'lockUnlock' && canLock == 1"
                >
                  <el-radio v-model="btnAilas" label="lockUnlock"
                    >签收</el-radio
                  >
                </el-row>
              </div>
              <!-- 有强制签收配置  且已签收-->
              <div v-else-if="item.isLock == true && canLock == 3">
                <el-row class="action-btn" v-if="item.alias == 'saveDraft'">
                  <el-radio v-model="btnAilas" label="saveDraft">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agree'">
                  <el-radio v-model="btnAilas" label="agree">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agreeTrans'">
                  <el-radio v-model="btnAilas" label="agreeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'opposeTrans'">
                  <el-radio v-model="btnAilas" label="opposeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'inqu'">
                  <el-radio v-model="btnAilas" label="inqu">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'addSign'">
                  <el-radio v-model="btnAilas" label="addSign">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'delegate'">
                  <el-radio v-model="btnAilas" label="delegate">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'startTrans'">
                  <el-radio v-model="btnAilas" label="startTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'taskDelay'">
                  <el-radio v-model="btnAilas" label="taskDelay">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'reject'">
                  <el-radio v-model="btnAilas" label="reject">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'endProcess'">
                  <el-radio v-model="btnAilas" label="endProcess">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'oppose'">
                  <el-radio v-model="btnAilas" label="oppose">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'approveLine'">
                  <el-radio v-model="btnAilas" label="approveLine">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'signSequence'">
                  <el-radio v-model="btnAilas" label="signSequence">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'signLine'">
                  <el-radio v-model="btnAilas" label="signLine">{{
                    item.name
                  }}</el-radio>
                </el-row>
              </div>
              <!-- 正常审批-->
              <div v-else>
                <el-row class="action-btn" v-if="item.alias == 'saveDraft'">
                  <el-radio v-model="btnAilas" label="saveDraft">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agree'">
                  <el-radio v-model="btnAilas" label="agree">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'agreeTrans'">
                  <el-radio v-model="btnAilas" label="agreeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'opposeTrans'">
                  <el-radio v-model="btnAilas" label="opposeTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'inqu'">
                  <el-radio v-model="btnAilas" label="inqu">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'addSign'">
                  <el-radio v-model="btnAilas" label="addSign">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'delegate'">
                  <el-radio v-model="btnAilas" label="delegate">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'startTrans'">
                  <el-radio v-model="btnAilas" label="startTrans">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'taskDelay'">
                  <el-radio v-model="btnAilas" label="taskDelay">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'reject'">
                  <el-radio v-model="btnAilas" label="reject">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'endProcess'">
                  <el-radio v-model="btnAilas" label="endProcess">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'oppose'">
                  <el-radio v-model="btnAilas" label="oppose">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'approveLine'">
                  <el-radio v-model="btnAilas" label="approveLine">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'signSequence'">
                  <el-radio v-model="btnAilas" label="signSequence">{{
                    item.name
                  }}</el-radio>
                </el-row>
                <el-row class="action-btn" v-if="item.alias == 'signLine'">
                  <el-radio v-model="btnAilas" label="signLine">{{
                    item.name
                  }}</el-radio>
                </el-row>
              </div>
            </div>
          </td>
        </tr>
        <tr>
          <td
            v-if="status == 'TRANSFORMEDINQU'"
            class="action-group action-btn"
          >
            <el-radio v-model="btnAilas" label="taskToInquReply"
              >征询回复</el-radio
            >
          </td>
        </tr>
        <tr>
          <td v-if="status == 'COMMU'" class="action-group action-btn">
            <el-radio v-model="btnAilas" label="commuFeedBack"
              >沟通反馈</el-radio
            >
          </td>
        </tr>
        <tr v-if="type == 'done' || type == 'request'">
          <td class="action-group action-btn">
            <el-radio v-model="btnAilas" label="handleRevoke">撤回</el-radio>
          </td>
        </tr>
        <tr v-if="type == 'read'">
          <td class="action-group action-btn">
            <el-radio v-model="btnAilas" label="handleRead">回复</el-radio>
          </td>
        </tr>
        <tr>
          <td style="text-align: center;">
            <el-button
              style="width: 100%;"
              type="primary"
              @click="checkInstStatus(submitRevoke)"
              size="small"
              :disabled="disabled"
              >提 交
            </el-button>
          </td>
        </tr>
      </tbody>
    </table>
    <!-- 驳回设置 -->
    <TaskToReject
      ref="taskToReject"
      :taskId="taskId"
      :leaderId="leaderId"
      :opinion="text"
      :extraConfig="extraConfig"
      @dimission="showPersonSelection"
    />
    <!-- 转办设置 -->
    <TaskToDelegate ref="taskToDelegate" :taskId="taskId" />
    <!-- 征询设置 -->
    <TaskToInqu ref="taskToInqu" :taskId="taskId" />
    <!-- 流转设置 -->
    <TaskToTrans ref="taskToTrans" :taskId="taskId" />
    <!-- 并行审批设置 -->
    <TaskToApproveLine ref="taskToApproveLine" :taskId="taskId" />
    <!-- 顺序签署设置 -->
    <TaskToSignSequence ref="taskToSignSequence" :taskId="taskId" />
    <!-- 并行签署设置 -->
    <TaskToSignLine ref="taskToSignLine" :taskId="taskId" :execId="execId" />
    <!-- 选择路径跳转 -->
    <TaskSelectDestination ref="taskSelectDestination" :taskId="taskId" />
  </div>
</template>
<script>
import OpinionText from "@/components/flow/task/OpinionText.vue";
import TaskToReject from "@/components/flow/task/TaskToReject.vue";
import TaskToInqu from "@/components/flow/task/TaskToInqu.vue";
import TaskToDelegate from "@/components/flow/task/TaskToDelegate.vue";
import TaskToTrans from "@/components/flow/task/TaskToTrans.vue";
import TaskToApproveLine from "@/components/flow/task/TaskToApproveLine.vue";
import TaskToSignLine from "@/components/flow/task/TaskToSignLine.vue";
import TaskToSignSequence from "@/components/flow/task/TaskToSignSequence.vue";
import TaskSelectDestination from "@/components/flow/task/TaskSelectDestination.vue";
import { mapState } from "vuex";
import req from "@/request.js";
import utils from "@/utils.js";
import { Base64 } from "js-base64";
import { Notify, Toast } from "vant";
import { Dialog } from "vant";
import wx from "weixin-js-sdk";

export default {
  name: "flowAction",
  components: {
    OpinionText,
    TaskToReject,
    TaskToInqu,
    TaskToDelegate,
    TaskToTrans,
    TaskToApproveLine,
    TaskToSignLine,
    TaskToSignSequence,
    TaskSelectDestination
  },
  props: [
    "instId",
    "type",
    "taskId",
    "execId",
    "defId",
    "status",
    "choiceExcutor",
    "jumpType",
    "instStatus",
    "leaderId",
    "readId", //知会任务待办传阅任务的主键ID
    "readDoneId", //知会任务已办传阅任务的主键ID
    "approvalArea" //审批区域显示的内容
  ],
  data() {
    return {
      dialogFormVisible: false,
      dailogTitle: "",
      opinion: "",
      isHand: "",
      state: "",
      canLock: "",
      formData: "",
      actionName: "",
      text: "",
      disabled: false,
      btnAilas: "", //选择的按钮
      token: utils.getUrlKey("token"),
      isApprovalOpinion: true, //是否显示审批意见
      iszFile: true, //是否显示正文
      isFile: true, //是否显示附件
      isProcessRecord: true, //是否显示处理记录
      isImageBpm: true, //是否显示流程图
      taskStatusArray: [
        "APPROVELINEING",
        "APPROVELINEED",
        "SIGNSEQUENCEING",
        "SIGNSEQUENCEED",
        "SIGNLINEING",
        "SIGNLINEED"
      ],
      afterJumpNodes: null,
      extraConfig: {
        dimissionTips: "", // 存在离职时提示
        noPersonSelect: false,
        showBackCurrentNode: true,
        exceptSelectNodeIds: []
      }
    };
  },
  watch: {
    status: {
      handler(newVal, oldVal) {
        this.state = newVal; //newVal即是status
        if (this.status == "TRANSFORMEDINQU") {
          this.btnAilas = "taskToInquReply";
        } else if (this.status == "COMMU") {
          this.btnAilas = "commuFeedBack";
        }
        if (
          this.state != "COPYTO" &&
          this.state != "FOLLOW" &&
          this.state != "COMMU"
        ) {
          this.$store.dispatch(
            "storeProcess/taskDetail",
            this.taskId + "&reqParams=&leaderId=" + this.leaderId
          ); //获取操作按钮
          this.$store
            .dispatch("storeProcess/canLock", {
              taskId: this.taskId,
              leaderId: this.leaderId
            })
            .then(canLock => {
              //获取任务是否能锁定
              if (
                canLock == 4 &&
                this.$router.history.current.fullPath.indexOf("token") > -1
              ) {
                canLock = "5";
              }
              this.canLock = canLock;
              //获取任务是否能锁定，1为能锁定，审批按钮为默认勾选签收
              // 默认同意按钮
              if (canLock == 1) {
                this.btnAilas = "agree";
              }
            });
        }
      }
    },
    rowsBtn: {
      handler(newVal, oldVal) {
        //单选操作按钮默认选择第一个
        if (newVal && newVal.length > 0 && this.canLock != 1) {
          this.btnAilas = newVal[0].alias;
        }
      },
      immediate: true
    }
  },
  computed: mapState({
    currentUser: state => state.login.currentUser,
    rowsBtn: state => state.storeProcess.rowsBtn
  }),
  created() {
    this.checkInstStatus();
    if (this.type == "done") {
      this.dailogTitle = "撤回";
      this.isHand = true;
    } else if (this.type == "request") {
      this.dailogTitle = "撤回到发起人";
      this.isHand = false;
    }
  },
  mounted() {
    //单选操作按钮默认选择第一个
    if (this.type == "done" || this.type == "request") {
      this.btnAilas = "handleRevoke";
    } else if (this.type == "read") {
      this.btnAilas = "handleRead";
    } else {
      if (this.rowsBtn && this.rowsBtn.length > 0 && this.canLock != 1) {
        this.btnAilas = this.rowsBtn[0].alias;
      }
    }
  },
  methods: {
    //获取常用意见
    getOpinion(opinion) {
      this.text = opinion;
    },
    //执行前置脚本
    tempScript(script) {
      if (script == undefined || script == "") {
        return true;
      }
      let _this = this;
      let _req = req;
      let boData = _this.$parent.$refs.formContent
        ? _this.$parent.$refs.formContent.data
        : _this.$parent.$parent.$refs.formContent.data;
      function evil() {
        let Fn = Function("_req", "boData", "_this", script); //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(_req, boData, _this);
        return result;
      }

      let resultValue = evil();
      return resultValue;
    },
    getOpinion(opinion) {
      this.text = opinion;
    },
    //保存按钮
    saveDraftBtn() {
      this.$store
        .dispatch("storeProcess/canLock", {
          taskId: this.taskId,
          leaderId: this.leaderId
        })
        .then(canLock => {
          //获取任务是否能锁定
          if (
            canLock == 4 &&
            this.$router.history.current.fullPath.indexOf("token") > -1
          ) {
            canLock = "5";
          }
          if (canLock == 4) {
            Toast("任务已被其他人签收了");
          } else {
            this.taskSaveDraft();
          }
        });
    },
    //同意按钮
    agreeBtn() {
      this.$loading({ fullscreen: true });
      this.$store
        .dispatch("storeProcess/canLock", {
          taskId: this.taskId,
          leaderId: this.leaderId
        })
        .then(canLock => {
          this.$loading().close();
          //获取任务是否能锁定
          if (
            canLock == 4 &&
            this.$router.history.current.fullPath.indexOf("token") > -1
          ) {
            canLock = "5";
          }
          if (canLock == 4) {
            Toast("任务已被其他人签收了");
          } else {
            this.taskAgree();
          }
        });
    },
    checkInstStatus(callback) {
      let this_ = this;
      this.$http
        .get(
          "${bpmRunTime}/runtime/instance/v1/getDefStatus?instId=" +
            (this.instId || "") +
            "&taskId=" +
            (this.taskId || "")
        )
        .then(function(resp) {
          if (resp.data) {
            resp.data += "";
            if (resp.data.indexOf("1") > -1) {
              this_.disabled = true;
              this_.$message.warning("当前流程实例已被挂起，无法审批");
            } else if (resp.data.indexOf("3") > -1) {
              this_.disabled = true;
              this_.$message.warning("当前流程定义已被禁止实例，无法审批");
            } else {
              callback();
            }
          } else if (callback) {
            callback();
          }
        });
    },
    //提交事件
    async submitRevoke() {
      if (this.btnAilas == "saveDraft") {
        //保存
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        this.$loading({ fullscreen: true });
        let scriptResult = await this.tempScript(beforeScript);
        this.$loading().close();
        //执行前置脚本返回false时终止按钮操作
        if (scriptResult) {
          _this.saveDraftBtn();
        }
      } else if (this.btnAilas == "agree") {
        //同意
        let _this = this;
        let formElementAry = document.getElementsByName("online-form");
        if (!formElementAry || !formElementAry[0]) {
          Toast("未获取到表单信息.");
          return;
        }
        let frmInst = formElementAry[0].__vue__;
        frmInst.$root.$validator
          .validateAll("custom-form")
          .then(async result => {
            if (result) {
              let item = utils.indexOfList(
                _this.rowsBtn,
                "alias",
                _this.btnAilas
              );
              let beforeScript = item.beforeScript; //前置脚本
              // _this.$loading({ fullscreen: true });
              let scriptResult = await _this.tempScript(beforeScript);
              if (scriptResult) {
                _this.agreeBtn();
              }
            } else {
              Toast("请正确的填写表单内容.");
            }
          });
      } else if (this.btnAilas == "handleRead") {
        //传阅回复
        this.handleRead();
      } else if (this.btnAilas == "handleRevoke") {
        //撤回
        this.handleRevoke();
      } else if (this.btnAilas == "commuFeedBack") {
        //沟通反馈
        this.commuFeedBack();
      } else if (this.btnAilas == "taskToInquReply") {
        //征询回复
        this.taskToInquReply();
      } else if (this.btnAilas == "reject") {
        //驳回
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToReject();
        }
      } else if (this.btnAilas == "delegate") {
        //转办
        this.taskToDelegate();
      } else if (this.btnAilas == "inqu") {
        //征询
        this.taskToInqu();
      } else if (this.btnAilas == "endProcess") {
        //流程终止
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToEndProcess();
        }
      } else if (this.btnAilas == "startTrans") {
        //流转
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToTrans();
        }
      } else if (this.btnAilas == "addSign") {
        //加签
        this.taskToAddSign();
      } else if (this.btnAilas == "taskDelay") {
        //任务延期
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToDelay();
        }
      } else if (this.btnAilas == "agreeTrans") {
        //同意（流转）
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskAgreeTrans();
        }
      } else if (this.btnAilas == "opposeTrans") {
        //反对（流转）
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskOpposeTrans();
        }
      } else if (this.btnAilas == "oppose") {
        //反对
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskOppose();
        }
      } else if (this.btnAilas == "lockUnlock") {
        //签收
        this.$store
          .dispatch("storeProcess/canLock", this.taskId)
          .then(canLock => {
            //获取任务是否能锁定
            if (
              canLock == 4 &&
              this.$router.history.current.fullPath.indexOf("token") > -1
            ) {
              canLock = "5";
            }
            if (canLock == 4) {
              Toast("任务已被其他人签收了");
            } else {
              this.lockUnlock();
            }
          });
      } else if (this.btnAilas == "approveLine") {
        //并行审批
        this.taskApproveLine();
      } else if (this.btnAilas == "signSequence") {
        // 顺序签署
        this.taskSignSequence();
      } else {
        // 并行签署
        this.taskSignLine();
      }
    },
    //保存
    taskSaveDraft() {
      utils.getOnlineFormData(false).then(
        formDataStr => {
          let data = this.handleFormData(formDataStr);
          data.defId = this.defId;
          data.approval = true;
          this.$loading({ fullscreen: true });
          this.$store.dispatch("storeProcess/saveDraft", data).then(() => {
            this.$loading().close();
            if (JSON.stringify(this.$route.query) == "{}") {
              this.goBackOrCloseWebview();
            } else {
              this.$router.push("/home");
            }
          });
        },
        reason => {
          if (reason == 1) {
            Toast("未获取到表单信息");
          } else if (reason == 5) {
            Toast("处理业务数据超时");
          }
        }
      );
    },
    //传阅回复
    handleRead() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Toast("请输入回复意见");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          instId: this.instId,
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/doNextCopyto", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.goBackOrCloseWebview();
          }
        });
      }
    },
    // 准备要提交的数据
    handleFormData(formDataStr) {
      let files = "";
      let zfiles = "";
      //   this.$refs.fileUpload.isFinishUpload();
      //   this.$refs.zfileUpload.isFinishUpload();

      //   if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
      //     zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
      //   }
      //   if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
      //     files = JSON.stringify(this.$refs.fileUpload.getFiles());
      //   }
      let opinion = "";
      if (this.$refs.opinionText && this.$refs.opinionText.getOpinion() != "") {
        opinion = this.$refs.opinionText.getOpinion();
      }

      let data = {
        taskId: this.taskId,
        actionName: this.actionName,
        destination: "",
        files: files,
        zfiles: zfiles,
        opinion: opinion,
        jumpType: "",
        agentLeaderId: this.leaderId,
        nodeUsers: "[]"
      };
      if (formDataStr.businessKey) {
        data.businessKey = formDataStr.businessKey;
        data.sysCode = formDataStr.sysCode;
        data.formType = "frame";
        if (formDataStr.vars) {
          data.vars = formDataStr.vars;
        }
      } else {
        data.data = Base64.encode(formDataStr);
        data.formType = "inner";
      }

      if (window.urgentStateValue) {
        data.urgentStateValue = window.urgentStateValue;
      }

      return data;
    },
    handleClose() {
      this.dialogFormVisible = true;
    },
    //获取任务锁定状态
    lockUnlock() {
      this.$store.dispatch("storeProcess/lockUnlock", this.taskId).then(() => {
        // this.$router.go(this.$router.currentRoute);
        utils.reload();
      });
    },
    //撤回
    handleRevoke(id, status) {
      if (status == "revokeToStart") {
        Toast("已撤回，不能再撤回");
        return false;
      }
      /*if (this.$refs.opinionText.getOpinion() == '') {
				Toast("请填写撤回意见")
				return false
			}*/
      let data = {
        instanceId: this.instId,
        isHandRevoke: this.isHand,
        cause: this.$refs.opinionText.getOpinion()
      };
      Dialog.confirm({
        title: "提示",
        message: "确认" + this.dailogTitle + "?"
      })
        .then(() => {
          this.$store
            .dispatch("storeProcess/revokeInstanceBtn", data)
            .then(isHandRevoke => {
              if (this.token != null) {
                window.close();
              } else {
                this.goBackOrCloseWebview();
              }
            });
        })
        .catch(() => {
          this.disabled = false;
        });
    },
    saveRevoke() {
      /*if (this.opinion == '') {
				Toast("请填写撤回意见")
				return false
			}*/
      let data = {
        instanceId: this.instId,
        isHandRevoke: this.isHand,
        cause: this.opinion
      };
      this.$store.dispatch("storeProcess/revokeInstanceBtn", data).then(() => {
        if (this.token != null) {
          window.close();
        } else {
          this.goBackOrCloseWebview();
        }
      });
      this.dialogFormVisible = false;
      this.opinion = "";
    },
    exitRevoke() {
      this.dialogFormVisible = false;
      this.opinion = "";
    },
    //沟通反馈
    commuFeedBack() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Toast("请输入意见内容");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          instId: this.instId,
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/doNextcommu", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.goBackOrCloseWebview();
          }
        });
      }
    },
    //征询回复
    taskToInquReply() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Toast("请输入意见内容");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          procDefId: this.defId,
          procInstId: this.instId,
          status: "inqu_reply",
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/taskToInquReply", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.goBackOrCloseWebview();
          }
        });
      }
    },
    //驳回设置
    taskToReject() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Toast("请填写驳回审批意见");
        return;
      }
      this.$refs.taskToReject.handleOpen(this.$refs.opinionText.getOpinion()); //父组件调用子组件方法
    },
    //转办设置
    taskToDelegate() {
      this.$refs.taskToDelegate.handleClose(); //父组件调用子组件方法
    },
    // //流程抄送
    // taskToCopyTo() {
    //   this.$refs.taskToCopyTo.handleClose(); //父组件调用子组件方法
    // },
    //征询设置
    taskToInqu() {
      this.$refs.taskToInqu.handleClose(); //父组件调用子组件方法
    },
    //流程终止
    taskToEndProcess() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Toast("请填写终止原因");
        return;
      }
      let files = "";
      this.$store.dispatch("login/validAndCompletedCurrent").then(() => {
        let data = {
          taskId: this.taskId,
          endReason: this.$refs.opinionText.getOpinion(),
          messageType: "inner",
          account: this.currentUser.account,
          files: files
        };
        this.$loading({ fullscreen: true });
        this.$store.dispatch("storeProcess/doEndProcess", data).then(() => {
          this.$loading().close();
          this.endProcessDialog = false;
          if (this.token != null) {
            window.close();
          } else {
            this.goBackOrCloseWebview();
          }
        });
      });
    },
    //流转设置
    taskToTrans() {
      this.$refs.taskToTrans.handleClose(); //父组件调用子组件方法
    },
    //加签设置
    taskToAddSign() {
      this.$refs.taskToAddSign.handleClose(); //父组件调用子组件方法
    },
    //任务延期
    taskToDelay() {
      this.$refs.taskToDelay.handleClose(); //父组件调用子组件方法
    },
    //并行审批
    taskApproveLine() {
      this.$refs.taskToApproveLine.handleClose(); //父组件调用子组件方法
    },
    // 顺序签署
    taskSignSequence() {
      this.$refs.taskToSignSequence.handleClose(); //父组件调用子组件方法
    },
    // 并行签署
    taskSignLine() {
      this.$refs.taskToSignLine.handleClose(); //父组件调用子组件方法
    },
    async doNext() {
      const this_ = this;
      utils.getOnlineFormData(true).then(
        async formDataStr => {
          let item = utils.indexOfList(this_.rowsBtn, "alias", this_.btnAilas);
          let afterScript = item.afterScript; //后置脚本
          let afterScriptResult = await this.tempScript(afterScript);
          if (afterScriptResult) {
            let data = this_.handleFormData(formDataStr);
            if (!data.opinion) {
              if (
                this_.actionName == "opposeTrans" ||
                this_.actionName == "oppose"
              ) {
                Toast("请输入反对意见");
                return;
              }
              data.opinion = this_.text = "同意";
            }
            if (
              (this_.choiceExcutor || this_.jumpType) &&
              !this_.taskStatusArray.includes(this_.status)
            ) {
              this.$loading({ fullscreen: true });
              this_.$store
                .dispatch("storeProcess/getAfterJumpNodes", {
                  taskId: this_.taskId,
                  data: data.data,
                  defId: "",
                  instId: ""
                })
                .then(res => {
                  this.afterJumpNodes = res;
                  let personSelect = true;
                  let isClean = false;
                  if (
                    this_.instStatus == "back" ||
                    this_.instStatus == "backToStart"
                  ) {
                    //驳回配置不是选择回到本节点
                    if (res.targetNode != "direct") {
                      personSelect = false;
                      if (res.afterNodes && res.afterNodes.length > 0) {
                        res.afterNodes.forEach(item => (item.excutorList = []));
                        this.afterJumpNodes = res;
                      }
                    }
                  } else {
                    isClean = true;
                  }
                  this.$loading().close();
                  if (
                    res.targetNode == "direct" ||
                    this.extraConfig.noPersonSelect ||
                    res.afterNodes.length == 0 ||
                    (personSelect &&
                      res.afterNodes.length == 1 &&
                      res.afterNodes[0].excutorList != undefined &&
                      res.afterNodes[0].excutorList.length == 1)
                  ) {
                    this_.disabled = true;
                    Dialog.confirm({
                      title: "提示",
                      message: "确认办理此任务?"
                    })
                      .then(() => {
                        this.$loading({ fullscreen: true });
                        this_.$store
                          .dispatch("storeProcess/complete", {
                            data,
                            message: this_.extraConfig.dimissionTips
                          })
                          .then(res => {
                            if (res.code === "210004") {
                              if (
                                !this.extraConfig.noPersonSelect &&
                                res.showPersonSelection
                              ) {
                                let afterNodeValue = res.value;
                                //如果下一个节点有人离职
                                this_.$store
                                  .dispatch("storeProcess/getNextNodes", {
                                    taskId: this_.taskId,
                                    data: data.data,
                                    defId: "",
                                    instId: ""
                                  })
                                  .then(res => {
                                    this.afterJumpNodes = res;
                                    this.afterJumpNodes.choiceExcutor =
                                      "candidate";
                                    this.afterJumpNodes.jumpType = "select";
                                    let formData = {};
                                    if (formDataStr.businessKey) {
                                      formData = formDataStr;
                                      formData.data = "";
                                    } else {
                                      formData.data = Base64.encode(
                                        formDataStr
                                      );
                                    }
                                    this.$refs.taskSelectDestination.showDailog(
                                      data.data,
                                      data.files,
                                      data.zfiles,
                                      data.opinion,
                                      {
                                        exceptSelectNodeIds: this.extraConfig
                                          .exceptSelectNodeIds,
                                        afterJumpNodes: this.afterJumpNodes,
                                        leaveNodeIds: [afterNodeValue]
                                      }
                                    ); //父组件调用子组件方法
                                  });
                              }
                            } else {
                              this.$loading().close();
                              if (this_.token != null) {
                                window.close();
                              } else {
                                this_.goBackOrCloseWebview();
                              }
                            }
                          });
                      })
                      .catch(() => {
                        this_.disabled = false;
                      });
                  } else {
                    if (isClean) {
                      this.afterJumpNodes.afterNodes.forEach(item => {
                        item.excutorList = [];
                      });
                    }
                    this_.$refs.taskSelectDestination.showDailog(
                      data.data,
                      data.files,
                      data.zfiles,
                      data.opinion,
                      {
                        exceptSelectNodeIds: this.extraConfig
                          .exceptSelectNodeIds,
                        afterJumpNodes: this.afterJumpNodes
                      }
                    );
                  }
                });
            } else {
              this_.disabled = true;
              Dialog.confirm({
                title: "提示",
                message: "确认办理此任务?"
              })
                .then(() => {
                  this.$loading({ fullscreen: true });
                  this_.$store
                    .dispatch("storeProcess/complete", {
                      data,
                      message: this_.extraConfig.dimissionTips
                    })
                    .then(res => {
                      if (res.code === "210004") {
                        if (
                          !this.extraConfig.noPersonSelect &&
                          res.showPersonSelection
                        ) {
                          let afterNodeValue = res.value;
                          //如果下一个节点有人离职
                          this_.$store
                            .dispatch("storeProcess/getNextNodes", {
                              taskId: this_.taskId,
                              data: data.data,
                              defId: "",
                              instId: ""
                            })
                            .then(res => {
                              this.afterJumpNodes = res;
                              this.afterJumpNodes.choiceExcutor = "candidate";
                              this.afterJumpNodes.jumpType = "select";
                              let formData = {};
                              if (formDataStr.businessKey) {
                                formData = formDataStr;
                                formData.data = "";
                              } else {
                                formData.data = Base64.encode(formDataStr);
                              }
                              this.$refs.taskSelectDestination.showDailog(
                                data.data,
                                data.files,
                                data.zfiles,
                                data.opinion,
                                {
                                  exceptSelectNodeIds: this.extraConfig
                                    .exceptSelectNodeIds,
                                  afterJumpNodes: this.afterJumpNodes,
                                  leaveNodeIds: [afterNodeValue]
                                }
                              ); //父组件调用子组件方法
                            });
                        }
                      } else {
                        if (this_.token != null) {
                          window.close();
                        } else {
                          this_.goBackOrCloseWebview();
                        }
                      }
                    });
                })
                .catch(() => {
                  this_.disabled = false;
                });
            }
          }
        },
        reason => {
          //TODO iframe表单
          if (reason == 3) {
            let formElementAry = document.getElementsByName("online-form");
            if (formElementAry && formElementAry.length == 1) {
              let frmInst = formElementAry[0].__vue__;

              let erritems = frmInst.$root.$validator.errors.items;
              let msg = "";
              for (let item of erritems) {
                let fieldLabel = "";
                if (item.field) {
                  fieldLabel = item.field;
                }
                if (item.field && item.field.indexOf("-") != -1) {
                  fieldLabel = item.field.substr(item.field.indexOf("-") + 1);
                }
                msg += fieldLabel + " " + item.msg + "<br/>";
              }
              if (msg) {
                this.$notify.error({
                  title: this.$t("common.errTip"),
                  dangerouslyUseHTMLString: true,
                  message: msg
                });
                return;
              }
            }
            Notify({ type: "warning", message: "请正确的填写表单内容" });
          }
        }
      );
    },
    // 返回上一页，推送关闭webview
    goBackOrCloseWebview() {
      if (sessionStorage.getItem("toCloseWebview")) {
        wx.closeWindow();
      } else {
        this.$router.go(-1);
      }
    },
    //同意
    taskAgree() {
      this.actionName = "agree";
      this.doNext();
    },
    //同意（流转）
    taskAgreeTrans() {
      this.actionName = "agreeTrans";
      this.doNext();
    },
    //反对
    taskOppose() {
      this.actionName = "oppose";
      this.doNext();
    },
    //反对（流转）
    taskOpposeTrans() {
      this.actionName = "opposeTrans";
      this.doNext();
    },
    showPersonSelection(afterNode, data, formDataStr) {
      const this_ = this;
      const afterNodeValue = afterNode.reduce((prev, cur) => {
        prev.push(cur.nextNodeId);
        return prev;
      }, []);
      //如果下一个节点有人离职
      this_.$store
        .dispatch("storeProcess/getNextNodes", {
          taskId: this_.taskId,
          data: data.data,
          defId: "",
          instId: "",
          nodeId: afterNodeValue.join()
        })
        .then(res => {
          this.afterJumpNodes = res;
          this.afterJumpNodes.choiceExcutor = "candidate";
          this.afterJumpNodes.jumpType = "select";
          // 历史候选人离职时，历史候选人置空
          this.afterJumpNodes.afterNodes.map(item => {
            if (item.nodeId === afterNodeValue) {
              item.excutorList = [];
            }
          });
          let formData = {};
          if (formDataStr.businessKey) {
            formData = formDataStr;
            formData.data = "";
          } else {
            formData.data = Base64.encode(formDataStr);
          }
          this.$refs.taskSelectDestination.showDailog(
            data.data,
            data.files,
            data.zfiles,
            data.opinion,
            {
              exceptSelectNodeIds: this.extraConfig.exceptSelectNodeIds,
              afterJumpNodes: this.afterJumpNodes,
              leaveNodeIds: [afterNodeValue]
            }
          ); //父组件调用子组件方法
        });
    }
  }
};
</script>
<style lang="scss" scoped>
div >>> .van-grid-item__icon {
  font-size: 15px;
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
  background-color: #ecf5ff;
}

.action-btn {
  float: left;
  padding-right: 5px;
}
</style>

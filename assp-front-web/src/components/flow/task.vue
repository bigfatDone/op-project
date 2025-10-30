<template>
  <div class="task-page" :style="{ height: calHeight }">
    <flow-container>
      <template #header>
        <el-row>
          <el-col
            :span="17"
            :md="17"
            :sm="24"
            :xs="24"
            style="padding: 0px 0px"
          >
            <div class="header-main-title">
              {{ subject }}
            </div>
            <div v-if="bpmTask.name" style="font-size: 14px">
              <span>当前节点：{{ bpmTask.name }}</span>
              <!-- <simple-time-notice :taskId="taskId" :instId="instId" v-if="showTimeNotice"></simple-time-notice> -->
            </div>
          </el-col>
          <el-col
            :span="7"
            :md="7"
            :sm="24"
            :xs="0"
            style="text-align: right; margin: 4px 0"
          >
            <el-button
              @click="handleRouterBack()"
              size="small"
              round
              plain
              v-if="
                ['COPYTO', 'FOLLOW'].includes(status) ||
                  (!type && !taskId) ||
                  ['end', 'manualend'].includes(instStatus)
              "
              >返回</el-button
            >
            <el-button
              v-if="userType && type != 'formModify'"
              type="primary"
              size="small"
              round
              plain
              @click="taskToCopyTo"
            >
              传阅
            </el-button>
            <el-button
              type="primary"
              size="small"
              round
              plain
              @click="printHtml"
            >
              打印
            </el-button>
            <el-button
              type="primary"
              size="small"
              round
              plain
              @click="relatedInformation"
            >
              查看
            </el-button>
          </el-col>
        </el-row>
      </template>
      <template #form-content>
        <FormContent
          ref="formContent"
          :instId="instId"
          :taskId="taskId"
          :type="type"
          :leaderId="leaderId"
          :readId="readId"
          :readDoneId="readDoneId"
          :nodeId="bpmTask.nodeId"
          :nodeName="bpmTask.name"
          :getFormData="getFormData"
        />
        <ProcessRecord
          v-show="
            (isProcessRecord && approvalArea) ||
              ['read', 'request', 'formModify'].includes(type) ||
              status == 'COMMU' ||
              status == 'FOLLOW'
          "
          :instId="procInstId"
        />
      </template>
      <template #form-diagram>
        <!-- 流程图 -->
        <ImageBpm
          v-show="
            (isImageBpm && approvalArea) ||
              ['read', 'request', 'formModify'].includes(type) ||
              status == 'COMMU' ||
              status == 'FOLLOW'
          "
          :notShowTitle="true"
          :instId="procInstId"
        />
      </template>
      <template #footer>
        <FlowAction
          :instId="procInstId"
          :type="type"
          :taskId="taskId"
          :execId="execId"
          :defId="defId"
          :status="status"
          :readId="readId"
          :myReadType="myReadType"
          :readDoneId="readDoneId"
          :choiceExcutor="choiceExcutor"
          :jumpType="jumpType"
          :instStatus="instStatus"
          :leaderId="leaderId"
          :approvalArea="approvalArea"
          :nodeId="bpmTask.nodeId"
          :nodeName="bpmTask.name"
          :procDefKey="bpmTask.procDefKey"
          :subject="subject"
          :instFormAndBO="instFormAndBO"
        />
      </template>
    </flow-container>
    <!-- 发起沟通 -->
    <TaskToCommu ref="taskToCommu" :instId="procInstId" :defId="defId" />
    <!-- 跟踪设置 -->
    <TaskFollow ref="taskFollow" :instId="procInstId" :defId="defId" />
    <!-- 流程图 -->
    <TaskImage ref="taskImage" :bpmnInstId="bpmnInstId" :instId="procInstId" />
    <!-- 相关信息 -->
    <RelatedInformation ref="relatedInformation" :instId="procInstId" />
    <!-- 流程传阅-->
    <TaskToCopyTo
      ref="taskToCopyTo"
      :taskId="copyTaskId"
      :instId="procInstId"
    />
    <!-- 流程催办 -->
    <TaskUrgent
      ref="taskUrgent"
      :instId="procInstId"
      :defId="defId"
      :subject="subject"
    />
    <!-- 催办记录 -->
    <UrgentRecord
      ref="urgentRecord"
      :promoterId="promoterId"
      :instId="procInstId"
    />
  </div>
</template>

<script>
import FormContent from "@/components/flow/formContent.vue";
import ImageBpm from "@/components/flow/imageBpm.vue";
import RelatedInformation from "@/components/flow/relatedInformation.vue";
import FlowAction from "@/components/flow/flowActionNew.vue";
import DoneAction from "@/components/flow/doneAction.vue";
import ProcessRecord from "@/components/flow/processRecord.vue";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import TaskToCommu from "@/components/flow/task/taskToCommu.vue";
import TaskFollow from "@/components/flow/task/taskFollow.vue";
import TaskImage from "@/components/flow/task/taskImage.vue";
import UrgentRecord from "@/components/flow/urgentRecord.vue";
import TaskUrgent from "@/components/flow/task/taskUrgent.vue";
import utils from "@/utils.js";

import { mapState, mapActions } from "vuex";
import { defineComponent } from "vue-demi";
import { useFlowHandler } from "@/composables/useFlowHandler.js";

export default defineComponent({
  name: "task",
  components: {
    FormContent,
    ImageBpm,
    FlowAction,
    ProcessRecord,
    TaskToCommu,
    TaskFollow,
    TaskImage,
    RelatedInformation,
    TaskToCopyTo,
    UrgentRecord,
    TaskUrgent,
    DoneAction
  },
  props: [
    "instId",
    "type",
    "taskId",
    "readId",
    "leaderId",
    "readDoneId",
    "myReadType"
  ],
  setup() {
    const { handleRouterBack } = useFlowHandler();
    return {
      handleRouterBack
    };
  },
  data() {
    return {
      procInstId: this.instId,
      copyTaskId: this.taskId,
      defId: "",
      bpmnInstId: "",
      subject: "",
      status: "",
      instStatus: "",
      choiceExcutor: "",
      printShow: true,
      jumpType: "",
      promoterId: "",
      execId: "",
      selectNodeId: "",
      bpmTask: {},
      instFormAndBO: null,
      calHeight: "auto",
      approvalArea: "", //审批区域显示的内容
      isImageBpm: true, //是否显示流程图
      isProcessRecord: true //是否显示审批记录
    };
  },
  computed: {
    userType() {
      let iuser = JSON.parse(sessionStorage.getItem("currentUser"));
      let departmentType = iuser.attributes.departmentType;
      let userType = departmentType === "oppein" ? true : false;
      return userType;
    }
  },
  watch: {
    $route(to, from) {
      if (to.params.instId) {
        this.$router.go(0);
      }
    }
  },
  methods: {
    //返回instFormAndBO 数据
    getFormData(instFormAndBO) {
      this.instFormAndBO = instFormAndBO;
    },
    //流程催办
    taskUrgent() {
      this.$store.dispatch("storeProcess/isEnd", this.procInstId).then(() => {
        this.$refs.taskUrgent.handleClose(); //父组件调用子组件方法
      });
    },
    //催办记录
    urgentRecord() {
      //获取当前用户ID
      this.promoterId = JSON.parse(
        sessionStorage.getItem("currentUser")
      ).userId;
      this.$refs.urgentRecord.handleClose(); //父组件调用子组件方法
    },
    //流程传阅
    taskToCopyTo() {
      if (this.type && this.type == "doneList") {
        this.selectNodeId = this.$refs.doneAction.getSelectNodeId();
      }
      this.$refs.taskToCopyTo.handleClose(this.selectNodeId, this.copyTaskId); //父组件调用子组件方法
    },
    //发起沟通
    taskToCommu() {
      this.$store.dispatch("storeProcess/isEnd", this.procInstId).then(() => {
        this.$refs.taskToCommu.handleClose(); //父组件调用子组件方法
      });
    },
    //跟踪设置
    taskFollow() {
      this.$store.dispatch("storeProcess/isEnd", this.procInstId).then(() => {
        this.$refs.taskFollow.handleOpen(); //父组件调用子组件方法
      });
    },
    //流程图
    taskImage() {
      this.$refs.taskImage.handleOpen(); //父组件调用子组件方法
    },
    //相关信息
    relatedInformation() {
      this.$refs.relatedInformation.handleClose(); //父组件调用子组件方法
    },
    //相关信息
    printHtml() {
      //得到当前窗口所有css 样式字符串
      var str = "",
        styles = document.querySelectorAll("style,link");
      for (var i = 0; i < styles.length; i++) {
        str += styles[i].outerHTML;
      }
      //此处把审批动作框给样式隐藏掉
      str += "<style>" + ".btn_region" + "{display:none;}</style>";
      //得到表单内容的html字符串
      var test = window.Print(".el-scrollbar__wrap", {
        "no-print": "top-btns-col no-print"
      });
      var printData = test.dom.innerHTML;
      //创建一个iframe在负像素位置
      var w,
        doc,
        iframe = document.createElement("iframe"),
        f = document.body.appendChild(iframe);
      iframe.id = "myIframe";
      iframe.setAttribute(
        "style",
        "position:absolute;width:0;height:0;top:-10px;left:-10px;"
      );
      w = f.contentWindow || f.contentDocument;
      doc = f.contentDocument || f.contentWindow.document;
      doc.open();
      //把样式跟html字符串拼接输出给iframe
      doc.write(str + printData);
      doc.close();
      //iframe渲染完成后,开启打印,并销毁iframe
      iframe.onload = function() {
        w.print();
        setTimeout(function() {
          document.body.removeChild(iframe);
        }, 100);
      };

      //  // this.printShow=false;
      //   setTimeout(() => {
      //     //得到要打印的html代码
      //     var test=Print('.el-scrollbar__wrap',
      //             {'no-print':'top-btns-col no-print'}
      //     );
      //     var printData =test.dom.innerHTML;
      //     // //替换bady
      //     // window.document.body.innerHTML =printData;
      //     // //新打开一个窗口
      //     // var newWindow = window.open();
      //     // //把旧窗口的全部html代码赋值给新窗口
      //     // newWindow.document.write(window.document.getElementsByTagName('html')[0].outerHTML);
      //     // window.location.reload();
      //     //   //开始打印
      //     // newWindow.print();
      //     //   //关闭新窗口
      //     // newWindow.close();

      //     var newWin = window.open(window.document.URL); //将本页在新窗口中打开,方便打印完成后关闭
      //     newWin.document.body.innerHTML = printData; //将打印的部分覆盖新打开窗帘的body元素；
      //     newWin.print();//打印
      //     newWin.close();//关闭打印窗口

      //     // window.document.body.innerHTML =printData;
      //     // window.print()
      //     // utils.reload();
      //   } ,0);
      //   return false;
    }
  },
  mounted() {
    this.$nextTick(() => {
      const taskPage = document.querySelector(".task-page");
      if (!taskPage) return;
      const top = taskPage.offsetTop;
      this.calHeight = window.innerHeight - top - 16 + "px";
    });
  },
  created() {
    window.agentLeaderId = this.leaderId;
    if (this.instId == undefined) {
      this.$store
        .dispatch("storeProcess/getNotice", this.taskId)
        .then(tasks => {
          this.procInstId = tasks.bpmTask.procInstId;
          this.defId = tasks.bpmTask.procDefId;
          this.bpmnInstId = tasks.bpmTask.bpmnInstId;
          this.subject = tasks.bpmTask.subject;
          this.status = tasks.bpmTask.status;
          this.execId = tasks.bpmTask.execId;
          this.bpmTask = tasks.bpmTask;
          this.instStatus = tasks.bpmTask.instStatus;

          if (tasks.curNodeDef && tasks.curNodeDef.nodeProperties) {
            let nodeProperties = tasks.curNodeDef.nodeProperties[0];
            this.choiceExcutor = nodeProperties.choiceExcutor;
            this.jumpType = nodeProperties.jumpType;
            this.approvalArea = nodeProperties.approvalArea;
            if (this.approvalArea.indexOf("processRecord") == -1) {
              this.isProcessRecord = false;
            }
            if (this.approvalArea.indexOf("imageBpm") == -1) {
              this.isImageBpm = false;
            }
          }
          if (!this.bpmnInstId && this.status != "COMMU") {
            this.$store.dispatch("storeProcess/noticeTurnDode", this.taskId); //知会任务待办转已办
          }
        });
      this.$store.dispatch("storeProcess/addReadRecord", this.taskId); //添加阅读记录
    } else {
      this.$store
        .dispatch("storeProcess/getInstanceByInstId", this.instId)
        .then(insts => {
          this.defId = insts.procDefId;
          this.bpmnInstId = insts.bpmnInstId;
          this.subject = insts.subject;
          this.instStatus = insts.status;
        });
      //知会任务待办转已办(待阅列表进来的)
      if (this.readId && !this.myReadType) {
        this.$store.dispatch("storeProcess/noticeTurnDode", this.readId);
      }
      //获取知会任务待办详情
      if (this.readId) {
        this.$store
          .dispatch("storeProcess/getBpmTaskNoticeById", this.readId)
          .then(row => {
            if (row.taskId) {
              this.copyTaskId = row.taskId;
            } else if (row.nodeId) {
              this.selectNodeId = row.nodeId;
            }
          });
      }
      //获取知会任务已办详情
      if (this.readDoneId) {
        this.$store
          .dispatch("storeProcess/getBpmTaskNoticeDoneById", this.readDoneId)
          .then(row => {
            if (row.taskId) {
              this.copyTaskId = row.taskId;
            } else if (row.nodeId) {
              this.selectNodeId = row.taskKey;
            }
          });
      }
    }
  },
  beforeRouteLeave(to, from, next) {
    // 删除表单脚本的缓存
    // 展示设计点将
    sessionStorage.removeItem("eipDialogValid");
    sessionStorage.removeItem("eipDialogConfirm");
    next();
  }
});
</script>
<style lang="scss" scoped>
.header-main-title {
  font-size: 15px;
  font-weight: bold;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
}

.el-header {
  padding: 0;
}

.top-subject-col > h3 {
  text-align: center;
  color: #666;
}

.top-btns-col {
  padding-right: 6px;
  height: 48px;
  line-height: 48px;
  text-align: right;
}

.top-btns-col > button {
  color: #666;
}

.top-btns-col > button >>> span {
  margin-left: 3px;
}

.top-btns-col > button:hover {
  color: #2761ff;
}

.text {
  font-size: 14px;
}

.item {
  padding: 18px 0;
}
@page {
  size: landscape;
}
.task-card {
  background: #fff;
}
.task-card_not {
  background: #fff;
  padding-top: 20px;
}
.task_header {
  width: inherit;
  z-index: 100;
  margin-top: -20px !important;
  padding-top: 20px;
  padding-right: 30px;
}
</style>

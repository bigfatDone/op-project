<template>
  <div class="xh_pop_box_01 flowTask">
    <HeaderBar :active="active" class="taskHeader">
      <span slot="title">{{ subject }}</span>
      <span slot="right">
        <div style="float: right;">
          <van-icon @click="iconClick" name="ellipsis" slot="right" />
          <van-action-sheet
            v-model="show"
            cancel-text="取消"
            @cancel="onCancel"
            :actions="actions"
            @select="onSelect"
          />
        </div>
      </span>
    </HeaderBar>
    <el-scrollbar class="elScollbar" id="elScollbar">
      <div class="xh_mb">
        <!-- 审批内容 -->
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
        />
      </div>
      <div
        style="margin-top: 10px;width:100%;background-color: #fff;"
        v-show="canShowProcess"
      >
        <!-- 处理记录 -->
        <ProcessRecord :instId="procInstId" />
      </div>
    </el-scrollbar>

    <div
      v-if="calShowFlowAction"
      :class="{
        'flow-action': calShowFlowAction && showFlowAction,
        'hide-flow-action': !(calShowFlowAction && showFlowAction)
      }"
    >
      <div style="width:100%;margin-top: 10px;background-color: #fff;">
        <div
          class="form-container"
          style="padding-left: 10px;padding-top: 8px;"
        >
          <van-row type="flex" @click="collapse">
            <van-col :span="20"><span>审批操作</span></van-col>
            <van-col :span="4"
              ><van-icon
                :name="showFlowAction ? 'arrow-down' : 'arrow-up'"
                style="margin-right:5px;"
            /></van-col>
          </van-row>
        </div>
        <el-scrollbar style="height:200px;">
          <div class="form-content">
            <div style="padding: 0 10px 5px;">
              <!-- 操作按钮 -->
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
              />
            </div>
          </div>
        </el-scrollbar>
      </div>
    </div>

    <!-- 催办 -->
    <TaskUrgent
      ref="taskUrgent"
      :defId="defId"
      :instId="procInstId"
      :subject="subject"
    />
    <!-- 跟踪 -->
    <TaskFollow ref="taskFollow" :defId="defId" :instId="procInstId" />
    <!-- 沟通 -->
    <TaskToCommu ref="taskToCommu" :defId="defId" :instId="procInstId" />
    <!-- 传阅 -->
    <TaskToCopyTo
      ref="taskToCopyTo"
      :taskId="copyTaskId"
      :instId="procInstId"
    />
    <!-- 相关信息 -->
    <RelatedInformation ref="relatedInformation" :instId="procInstId" />
    <!-- 催办记录 -->
    <UrgentRecord
      ref="urgentRecord"
      :promoterId="promoterId"
      :instId="procInstId"
    />
    <!-- 流程图 -->
    <TaskImage ref="taskImage" :instId="procInstId" />
  </div>
</template>

<script>
import TaskImage from "@/components/flow/task/TaskImage.vue";
import { mapState, mapActions } from "vuex";
import FormContent from "@/components/flow/FormContent.vue";
import ProcessRecord from "@/components/flow/task/ProcessRecord.vue";
import UrgentRecord from "@/components/flow/task/UrgentRecord.vue";
import FlowAction from "@/components/flow/task/FlowAction.vue";
import TaskUrgent from "@/components/flow/task/TaskUrgent.vue";
import TaskFollow from "@/components/flow/task/TaskFollow.vue";
import TaskToCommu from "@/components/flow/task/TaskToCommu.vue";
import TaskToCopyTo from "@/components/flow/task/TaskToCopyTo.vue";
import RelatedInformation from "@/components/flow/RelatedInformation.vue";
import utils from "@/utils.js";
import { Base64 } from "js-base64";
import { Notify } from "vant";
export default {
  name: "task",
  components: {
    FormContent,
    Notify,
    ProcessRecord,
    FlowAction,
    TaskUrgent,
    TaskFollow,
    TaskToCommu,
    TaskToCopyTo,
    RelatedInformation,
    UrgentRecord,
    TaskImage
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
  data() {
    return {
      show: false, //共用按钮是否显示
      showFlowAction: true,
      // actions: [
      //   /* { name: '跟踪', color: '#2161ff' },
      //   { name: '沟通' ,color: '#2161ff' },*/
      //   { name: "传阅", color: "#2161ff" },
      //   { name: "流程图", color: "#2161ff" },
      //   { name: "相关信息", color: "#2161ff" }
      // ],
      procInstId: this.instId, //流程实例ID
      copyTaskId: this.taskId, //流程任务ID
      defId: "", //流程定义ID
      bpmnInstId: "",
      subject: "", //流程标题
      status: "", //流程状态
      instStatus: "",
      choiceExcutor: "", //选择处理人
      jumpType: "", //跳转类型
      promoterId: "", //当前用户ID
      execId: "", //并行签署设置用的
      approvalArea: "", //审批区域显示的内容
      text: "", //审批意见
      bpmTask: {},
      formContentHeight: 300,
      maxHeight: null
    };
  },
  computed: {
    calShowFlowAction: function() {
      return (
        this.type != "done" &&
        this.type != "request" &&
        (this.type != undefined || this.taskId != undefined) &&
        this.status != "FOLLOW" &&
        this.instStatus != "end" &&
        this.instStatus != "manualend"
      );
    },
    canShowProcess() {
      const { hideProcess } = this.$route.query;
      return !hideProcess;
    },
    active: function() {
      let name = this.$route.name;
      if (name == "defaultInst" || name == "inst") {
        //已列表打开
        return 1;
      } else if (name == "task") {
        //代办任务打开
        return 0;
      } else if (name == "instRead" || name == "myRead") {
        return 2;
      }
      return 0;
    },
    actions() {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      let departmentType = user.attributes.departmentType;
      let userType = departmentType === "oppein" ? true : false;
      let lists = [
        /* { name: '跟踪', color: '#2161ff' },
          { name: '沟通' ,color: '#2161ff' },*/
        { name: "流程图", color: "#2161ff" },
        { name: "相关信息", color: "#2161ff" }
      ];
      if (userType) {
        lists.push({ name: "传阅", color: "#2161ff" });
      }
      return lists;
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
    handleScroll() {
      if (document.querySelector(".el-tooltip__popper.is-light")) {
        document.querySelector(".el-tooltip__popper.is-light").style.display =
          "none";
      }
    },
    collapse() {
      this.showFlowAction = !this.showFlowAction;
      this.initHeight(this.showFlowAction);
    },
    //点击右上角图标事件
    iconClick() {
      this.show = true;
    },
    //选中选项时触发，禁用或加载状态下不会触发
    onSelect(item) {
      switch (item.name) {
        case "催办":
          this.taskUrgent();
          break;
        case "跟踪":
          this.taskFollow();
          break;
        case "沟通":
          this.taskToCommu();
          break;
        case "传阅":
          this.taskToCopyTo();
          break;
        case "相关信息":
          this.relatedInformation();
          break;
        case "催办记录":
          this.urgentRecord();
          break;
        case "流程图":
          this.taskImage();
          break;
      }
      this.show = false;
    },
    //取消按钮点击时触发
    onCancel() {
      this.show = false;
    },
    //流程催办
    taskUrgent() {
      this.$store.dispatch("storeProcess/isEnd", this.procInstId).then(() => {
        this.$refs.taskUrgent.handleClose(); //父组件调用子组件方法
      });
    },
    //催办记录
    urgentRecord() {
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
      this.show = false;
      setTimeout(() => {
        var test = Print("#printTest1", {
          "no-print": "top-btns-col no-print"
        });
        var printData = test.dom.innerHTML;
        window.document.body.innerHTML = printData;
        window.print();
        utils.reload();
      }, 0);
      return false;
    },
    initHeight(showFlowAction) {
      if (window.innerHeight) {
        this.formContentHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.formContentHeight = document.body.clientHeight;
      }
      if (this.calShowFlowAction && showFlowAction) {
        this.formContentHeight = this.formContentHeight - 300;
      }
      if (!this.maxHeight) {
        this.maxHeight = this.formContentHeight;
      }
      if (this.maxHeight) {
        if (!(this.calShowFlowAction && showFlowAction)) {
          this.formContentHeight = this.maxHeight + 300;
        } else {
          this.formContentHeight = this.maxHeight;
        }
      }
    }
  },
  created() {
    setTimeout(() => {
      window.addEventListener("resize", () => {
        this.initHeight(true);
      });
      // 苹果
      window.addEventListener("focusout", () => {
        this.initHeight(true);
      });
    }, 1000);

    /*if(!this.taskId && this.type!='read' && !this.myReadType){
      this.actions.push({ name: '催办',color: '#2161ff'  });
    }
    if(this.type!='read'  && !this.myReadType){
      this.actions.push({ name: '催办记录',color: '#2161ff'  });
    }*/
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
          this.initHeight(this.showFlowAction);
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
    //获取当前用户ID
    this.promoterId = JSON.parse(sessionStorage.getItem("currentUser")).userId;
  },
  mounted() {
    this.$nextTick(() => {
      document
        .querySelector("#elScollbar .el-scrollbar__wrap")
        .addEventListener("scroll", this.handleScroll, true);
    });
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      vm.initHeight(true);
    });
  },
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变，但是该组件被复用时调用
    // 举例来说，对于一个带有动态参数的路径 /foo/:id，在 /foo/1 和 /foo/2 之间跳转的时候，
    // 由于会渲染同样的 Foo 组件，因此组件实例会被复用。而这个钩子就会在这个情况下被调用。
    // 可以访问组件实例 `this`
    // 删除表单脚本的缓存
    // 展示设计点将
    sessionStorage.removeItem("eipDialogValid");
    sessionStorage.removeItem("eipDialogConfirm");
    next(vm => {
      vm.initHeight(true);
    });
  }
};
</script>
<style lang="scss" scoped>
.flowTask {
  display: flex;
  flex-direction: column;
}
.taskHeader {
  height: 46px !important;
}
.elScollbar {
  flex: 1;
  padding-bottom: 50px;
}
div >>> .van-icon {
  position: relative;
  display: inline-block;
  font: normal normal normal 14px/1 vant-icon;
  font-size: 20px;
  text-rendering: auto;
  -webkit-font-smoothing: antialiased;
}
.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 8px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color) 9;
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.form-container ::v-deep .van-row .van-col span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.xh_su {
  text-align: left;
  padding-top: 20px;
  padding-left: 15px;
  padding-bottom: 20px;
  border-top: 1px solid rgba(241, 244, 247, 1);
  background: rgba(255, 255, 255, 1);
  border-bottom: 1px dashed #f1f2f5;
}

.xh_bd {
  line-height: 22px;
  font-size: 16px;
  color: rgba(0, 0, 0, 0.85);
  background-size: 4px 13px;
  position: relative;
  font-weight: bold;
  word-wrap: break-word;
  width: 97%;
}

.xh_pop_box_01 {
  width: 100%;
  height: 100%;
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1500;
  background: #f5f5f5;
  overflow-y: auto;
}

.xh_mb {
  background-color: #fff;
}

div >>> .el-scrollbar .el-scrollbar__wrap {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch;
}
div >>> .flow-action .el-scrollbar .el-scrollbar__wrap {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch;
}
.flow-action {
  height: 252px;
  position: absolute;
  bottom: 0;
  width: 100%;
  background: #fff;
  z-index: 2;
}
.hide-flow-action {
  height: 50px;
  position: absolute;
  bottom: 0;
  width: 100%;
}
</style>

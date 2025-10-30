<template>
  <div class="task-content">
    <form-content v-if="taskDetail" :taskId="taskId" type="H5"></form-content>
    <processing-task-prev-record
      :instId="instId"
      v-if="taskDetail"
    ></processing-task-prev-record>
    <!-- <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram> -->
    <div style="height:300px"></div>
    <flow-action
      class="flow-action"
      v-if="taskDetail"
      :taskDetail="taskDetail"
      :taskId="taskId"
      :instId="instId"
      :buttonList="buttonList"
      :nextActivityNodeList="nextActivityNodeList"
      :activityId="taskDetail.activityId"
      :on-before-action="onAfterSetParams"
      @handle-success="handleRouterBack"
      @handle-back="handleRouterBack"
      @handle-error="onError"
    ></flow-action>
    <flow-preview-pdf 
      v-if="hadInvestment" 
      ref="flowPreviewPdfRef"
    ></flow-preview-pdf>
  </div>
</template>
<script>
import { Toast } from "vant";
import miopFlowCenter from "../../api/miopFlowCenter";
import flowPreviewPdf from "@/views/groupInvestment/components/flowPreviewPdf.vue";
export default {
  components: {
    flowPreviewPdf
  },
  data() {
    return {
      taskId: "",
      instId: "",
      taskDetail: "",
      buttonList: [],
      nextActivityNodeList: [],
      hadInvestment: false
    };
  },
  async created() {
    this.taskId = this.$route.query.taskId;
    this.instId = this.$route.query.instId;
    miopFlowCenter
      .getTaskDetail({
        id: this.taskId,
        type: "H5"
      })
      .then(res => {
        this.taskDetail = res.data;
        if (this.taskDetail) {
          this.buttonList = this.taskDetail.buttonList || [];
          if (this.taskDetail.processInstanceName.includes("转让协议")) {
            this.hadInvestment = true;
            this.buttonList.unshift({
              name: "参数预览",
              type: "view",
              requestUri: "/task/view",
              active: true
            });
            this.buttonList.unshift({
              name: "原文件预览",
              type: "view",
              requestUri: "/task/oldFileView",
              active: true
            });
          }
          this.nextActivityNodeList =
            this.taskDetail.nextActivityNodeList || [];
        }
      });
  },
  methods: {
    async onAfterSetParams(type, params) {
      if (type == "/task/view") {
        await this.$refs.flowPreviewPdfRef.handleViewPdf(params);
        return false;
      } else if (type == "/task/oldFileView") {
        await this.$refs.flowPreviewPdfRef.handleOldFileView(params);
        return false;
      }
    },
    handleRouterBack() {
      Toast.success("操作成功");
      this.$router.back();
    },
    onError(msg, type, data) {
      let message;
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user).attributes;
      console.log(data);
      const errMsg = iUser.orgId == "1" ? "事业部制度" : "商场";
      if (data.code == "117034") {
        message = `提交失败，下一节点未配置处理人，请联系${errMsg}管理员`
      } else if (data.code == "117034" || data.code == "117023") {
        message = `提交失败，下一节点找不到处理人，请联系${errMsg}管理员`
      } else if (data.code) {
        message = msg;
      } else {
        return;
      }
      Toast.fail({
        duration: 3000,
        message: message,
        className: "start-toast-style"
      });
    }
  }
};
</script>
<style lang="scss" scoped>
.flow-action {
  position: sticky;
  bottom: 0;
  left: 0;
}
.task-content {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
</style>
<style>
.start-toast-style {
  width: 60%;
}
</style>

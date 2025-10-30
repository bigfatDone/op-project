<template>
  <div class="task-content">
    <form-content
      v-if="taskDetail"
      :formDetail="taskDetail"
      type="H5"
    ></form-content>
    <!-- <processing-task-prev-record
      :instId="instId"
      v-if="taskDetail"
    ></processing-task-prev-record> -->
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
      :gatewayPath="taskDetail && taskDetail.formDataGateway"
      :activityId="taskDetail.activityId"
      @handle-success="handleSuccess"
      @handle-back="handleRouterBack"
      @handle-error="onError"
    ></flow-action>
  </div>
</template>
<script>
import { Toast } from "vant";
import workflowApi from "@/api/miopFlowCenter";
export default {
  data() {
    return {
      taskId: "",
      instId: "",
      taskDetail: "",
      buttonList: [],
      nextActivityNodeList: []
    };
  },
  async created() {
    this.taskId = this.$route.query.taskId;
    this.instId = this.$route.query.instId;
    workflowApi
      .getTaskDetail({
        id: this.taskId,
        type: "H5"
      })
      .then(res => {
        this.taskDetail = res.data;
        if (this.taskDetail) {
          this.buttonList = this.taskDetail.buttonList || [];
          this.nextActivityNodeList =
            this.taskDetail.nextActivityNodeList || [];
        }
      });
  },
  methods: {
    handleSuccess() {
      Toast.success("操作成功");
      this.$router.go(-1);
    },
    handleRouterBack() {
      this.$router.back();
    },
    onError(msg, type, data) {}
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

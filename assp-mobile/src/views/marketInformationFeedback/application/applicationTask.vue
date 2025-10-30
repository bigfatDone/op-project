<template>
  <div class="page" v-if="detail">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{ detail && detail.processInstanceName }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="page-content">
      <form-content
        :task-id="$route.query.taskId"
        :inst-id="instId"
        type="H5"
        :node-id="detail.activityId"
        :readOnly="detail.processStatus !== 'REJECT'"
        @onLoadDetail="onLoadDetail"
      />
      <flow-record :instId="instId" v-if="detail"></flow-record>
    </div>
    <template>
      <flow-action
        class="flow-action"
        v-if="detail"
        :taskDetail="detail"
        :taskId="detail.taskId || taskId"
        :instId="instId || detail.processInstanceId"
        :buttonList="detail.buttonList"
        :nextActivityNodeList="detail.nextActivityNodeList"
        :activityId="detail.activityId"
        :gatewayPath="detail.formDataGateway"
        @handle-success="handleRouterBack"
        @handle-back="handleRouterBack"
        @handle-error="onError"
      ></flow-action>
    </template>
  </div>
</template>

<script>
import { Sticky, Toast, Button } from "vant";
import Vue from "vue";
import req from "@/request";
import { getOnlineFormData } from "@oppein/op-web-form/lib/form-utils.umd.js";

Vue.use(Button);
Vue.use(Sticky);
export default {
  name: "applicationTask",
  components: {},
  data() {
    return {
      formHtml: null,
      businessKey: null,
      instId: null,
      taskId: null,
      detail: null,
      flowKey: null
    };
  },
  created() {
    this.getTaskDetail();
  },
  mounted() {
    this.businessKey = this.$route.query.businessKey;
    this.instId = this.$route.query.instId;
    this.flowKey = this.$route.query.flowKey;
    this.taskId = this.$route.query.taskId;
    // this.fetchData();
  },
  methods: {
    // 获取详情，避免再次调用接口获取
    onLoadDetail(formHtml) {
      this.formHtml = formHtml;
      console.log(JSON.stringify(formHtml, null, 8));
    },
    async getTaskDetail() {
      const { status, data } = await req
        .get(`${window.apiageway}/workflow/task`, {
          id: this.$route.query.taskId,
          type: "H5"
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    },
    doApply() {
      return req
        .post(`${window.apiageway}/workflow/task/apply`, {
          commentType: "APPLY",
          taskId: this.taskId,
          processInstanceId: this.instId
        })
        .then(res => res.data);
    },
    async fetchData() {
      const { status, data } = await req
        .post(`${window.apiageway}/comprehensive/activityInstance/taskDetail`, {
          businessKey: this.$route.query.businessKey,
          taskId: this.$route.query.taskId
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    },
    async getFormData(isVerification = true) {
      let el = document.getElementsByName("online-form")[0] || false;
      if (el) {
        return await getOnlineFormData(isVerification);
      }
      return false;
    },
    async updateData() {
      const _toast = Toast.loading({
        message: "加载中...",
        forbidClick: true,
        loadingType: "spinner"
      });
      const option = await this.getFormData();
      const { status, message } = await req
        .post(
          `${window.apiageway}/comprehensive/activityInstance/save`,
          JSON.parse(option)
        )
        .then(res => res.data)
        .finally(() => _toast.close());
      const failToast = messageText => {
        Toast.fail({
          duration: 3000,
          message: messageText || "操作失败，请稍后再试！",
          className: "start-toast-style"
        });
      };
      if (!status) {
        return failToast(message);
      }
      const {
        status: applyStatus,
        message: applyMessage
      } = await this.doApply().finally(() => _toast.close());
      if (!applyStatus) {
        return failToast(applyMessage);
      }
      Toast.success({
        duration: 500,
        message: "提交成功！",
        className: "start-toast-style",
        onClose: () => this.$router.back()
      });
    },
    handleRouterBack() {
      this.$router.back();
    },
    onError(msg, type, data = {}) {
      let message;
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user).attributes;
      const errMsg = iUser.orgId == "1" ? "事业部制度" : "商场";
      if (data.code === "117034") {
        message = `提交失败，下一节点未配置处理人，请联系${errMsg}管理员`;
      } else if (data.code === "117034" || data.code === "117023") {
        message = `提交失败，下一节点找不到处理人，请联系${errMsg}管理员`;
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
.page {
  overflow: auto;
  height: 100vh;
  &-content {
    padding: 10px;
  }
}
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
::v-deep .common-words .el-tag {
  margin-bottom: 5px !important;
}
::v-deep {
  .form-content__header {
    display: none;
  }
  .form-content__container {
    margin-top: 0;
  }
}

.action-group {
  background-color: #ffffff;
  position: sticky;
  box-sizing: border-box;
  left: 0;
  bottom: 0;
  z-index: 99;
  width: 100%;
  padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
  padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
}
::v-deep .process-start {
  padding: 15px 0;
}
::v-deep .btnArea {
  display: flex;
  padding: 0 10px;
  justify-content: center;
  button {
    width: calc(50% - 10px);
    padding: 16px 15px;
    font-size: 14px;
  }
}
::v-deep .btnArea button:last-child {
  display: none;
}
</style>

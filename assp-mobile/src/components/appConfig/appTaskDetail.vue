<template>
  <div>
    <HeaderBar><span slot="title">任务详情</span></HeaderBar>
    <div class="taskDetailBox" v-if="appConfig.getData">
      <appForm
        ref="appForm"
        :statusId="appConfig.statusId"
        :statusCode="appConfig.statusCode"
        :dataId="appConfig.dataId"
        :viewDetail="appConfig.viewDetail"
        :viewDetailNeedBackBtn="true"
        :type="appConfig.type"
        :allAppInfo="allAppInfo"
        :taskDetail="taskDetail"
      ></appForm>
    </div>
  </div>
</template>

<script>
import appForm from "@/components/appConfig/appForm.vue";
export default {
  name: "appTaskDetail",
  components: {
    appForm
  },
  data() {
    return {
      appConfig: {
        statusId: "",
        statusCode: "",
        dataId: "",
        viewDetail: true,
        getData: false,
        type: ""
      },
      allAppInfo: {},
      taskDetail: {}
    };
  },
  async mounted() {
    await this.getTaskDetail();
    await this.getTaskDetailStatusId();
    await this.getAllAppInfo();
    this.getAppConfig();
  },
  methods: {
    getTaskDetail() {
      return new Promise((resolve, reject) => {
        this.$http
          .get("${ssms}/projectTask/get", {
            id: this.$route.params.id
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.taskDetail = res.data;
              this.$store.dispatch("ssms/saveTaskDetail", this.taskDetail);
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getTaskDetailStatusId() {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            window.context.portal +
              `/assp/commonFormAppStatus/v1/getJson?appId=${this.taskDetail.appId}`
          )
          .then(res => {
            if (res.data.success) {
              if (
                res.data.data &&
                res.data.data.statusList &&
                res.data.data.statusList.length
              ) {
                res.data.data.statusList.forEach(item => {
                  if (item.statusCode === this.taskDetail.taskLableCode) {
                    this.taskDetail.ajaxStatusId = item.id;
                  }
                });
                resolve(true);
              } else {
                reject(false);
              }
            } else {
              reject(false);
            }
          });
      });
    },
    getAllAppInfo() {
      return new Promise((resolve, reject) => {
        this.$http
          .post("${ssms}/projectInstanceApp/pageFindByCriteria", {
            projectInstanceId: this.taskDetail.projectInstanceId
          })
          .then(result => {
            const res = result.data;
            if (res.status) {
              this.allAppInfo = res.data.records[0];
              resolve(true);
            } else {
              reject(false);
            }
          });
      });
    },
    getAppConfig() {
      if (this.$route.name === "appTaskDetailHandle") {
        this.appConfig.viewDetail = false;
      }
      this.appConfig.dataId = this.$route.params.dataId;
      // 获取配置
      this.appConfig.statusId = this.taskDetail.ajaxStatusId;
      this.appConfig.statusCode = this.taskDetail.taskLableCode;
      if (this.taskDetail.projectFlowType === "MAINSTREAM") {
        this.appConfig.type = "mainStreamTask";
      } else {
        this.appConfig.type = "tributaryTask";
      }
      if (!this.appConfig.statusId || !this.appConfig.statusCode) {
        this.$message(`该任务的没有配置应用标签，请联系管理员`);
        return;
      }
      this.appConfig.getData = true;
      this.$nextTick(() => {
        this.$refs.appForm.showForm();
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.taskDetailBox {
  height: calc(100vh - 46px);
  overflow-x: hidden;
  overflow-y: scroll;
}
</style>

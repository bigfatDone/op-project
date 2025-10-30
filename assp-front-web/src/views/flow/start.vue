<template>
  <div class="start">
    <form-content
      class="start-form"
      :flowKey="flowKey"
      :draftId="draftId"
      @onLoadDetail="onLoadDetail"
      type="PC"
    ></form-content>
    <process-start
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      :gatewayPath="(detail && detail.formDataGateway) || ''"
      :isDraft="isDraft"
      @handle-success="handleSuccess"
      @handle-error="onError"
      @handle-back="back"
      @handle-draft="saveDraft"
      :before-action="handleBefore"
    ></process-start>
    <div style="height: 80px;"></div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      isDraft: true,
      detail: null,
      flowKey: null,
      flowId: "",
      draftId: "",
      type: "",
      routeName: ""
    };
  },
  methods: {
    handleSuccess(draftId) {
      this.draftId = draftId;
      this.back("success");
    },
    back(type) {
      let currentRouteName = this.$router.currentRoute.name;
      let crumbsList = sessionStorage.getItem("crumbsList") || "[]";
      crumbsList = JSON.parse(crumbsList);
      let otherCrumbsList = [];
      crumbsList.forEach(item => {
        if (item.name !== currentRouteName) {
          otherCrumbsList.push(item);
        }
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(otherCrumbsList));
      if (type == "success" && this.type == "investment") {
        this.$message.success("提交成功");
        setTimeout(() => {
          if (this.routeName) {
            this.$router.push({ name: this.routeName });
          } else {
            this.$router.go(-1);
          }
        }, 1000);
      } else if (type == "success" && this.type == "changeSize") {
        this.$message.success("提交成功");
        setTimeout(() => {
          this.$router.push({
            name: "qualityFeedbackList"
          });
        }, 1000);
      } else if (this.type == "buySeat") {
        if (type == "success") {
          this.$message.success("提交成功");
        }
        setTimeout(
          () => {
            this.$router.push({
              name: "feiShuSeatManagementMtdsDetail"
            });
          },
          type == "success" ? 3000 : 1000
        );
      } else if (type == "success" && this.type == "customerData") {
        this.$message.success("提交成功");
        const user = JSON.parse(sessionStorage.getItem("currentUser"));
        if (
          user &&
          this.detail &&
          this.detail.data &&
          this.detail.data.dyfo_survey_stat_apply &&
          this.detail.data.dyfo_survey_stat_apply.legal_person_phone &&
          user.mobile ===
            this.detail.data.dyfo_survey_stat_apply.legal_person_phone
        ) {
          this.$router.push({
            name: "toElecSignPage",
            query: { id: this.draftId }
          });
        } else {
          this.$router.go(-1);
        }
      } else if (this.draftId || !this.isDraft || this.type == "customerData") {
        this.$router.go(-1);
      } else {
        this.$router.go(-2);
      }
    },
    onError(message, msgType) {
      console.log(message);
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let msg;
      if (user.attributes.orgId == "1") {
        msg = `${message}请联系事业部制度管理员!`;
      } else {
        msg = `${message}请联系商场管理员!`;
      }
      this.$message.error({
        duration: 3000,
        message: msgType == "message" ? message : msg
      });
    },
    saveDraft() {
      this.$message.success("草稿保存成功");
    },
    handleBefore() {
      return new Promise(resolve => {
        if (
          [
            "investment",
            "changeSize",
            "eleSign",
            "buySeat",
            "customerData"
          ].includes(this.type)
        ) {
          resolve(true);
          return;
        }
        this.$confirm(
          "请如实填报，对于存在弄虚作假行为、骗取、虚报集团费用补贴的，将按《欧派家居集团经销商补贴稽查管理规定》最新版本进行严肃处理。",
          "提示",
          {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            resolve(true);
          })
          .catch(() => {
            resolve(false);
          });
      });
    },
    onLoadDetail(detail) {
      this.detail = detail;
      this.$forceUpdate();
    }
  },
  created() {
    const { flowKey, draftId, type, routeName } = this.$route.query;
    this.flowKey = flowKey;
    this.draftId = draftId;
    this.type = type;
    this.routeName = routeName;
    if (this.type == "investment" || this.type == "eleSign") {
      this.isDraft = false;
    }
  }
};
</script>
<style lang="scss" scoped>
.start-form {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
.content {
  box-shadow: 0px -1px 6px 2px #eee;
}
.flow-action {
  position: fixed;
  bottom: 0;
  left: 0;
}
.start {
  margin-top: -20px;
}
.process-start {
  width: 86% !important;
}
</style>

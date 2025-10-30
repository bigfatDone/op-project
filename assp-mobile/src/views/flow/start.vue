<template>
  <div class="start">
    <form-content
      class="start-form"
      :flowKey="flowKey"
      :draftId="draftId"
      @onLoadDetail="onLoadDetail"
      type="H5"
    ></form-content>
    <process-start
      class="process-start"
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      :isDraft="isDraft"
      :gatewayPath="(detail && detail.formDataGateway) || ''"
      @handle-success="handleSuccess"
      @handle-error="onError"
      @handle-back="back"
      @handle-draft="saveDraft"
      :before-action="handleBefore"
    ></process-start>
    <!-- <div style="height: 80px;"></div> -->
  </div>
</template>
<script>
import { Toast } from "vant";
import { getOnlineFormData } from "@oppein/op-web-form";
import { defineComponent } from "vue-demi";
export default defineComponent({
  data() {
    return {
      detail: null,
      flowKey: null,
      flowId: "",
      draftId: "",
      isDraft: true
    };
  },
  methods: {
    handleSuccess() {
      this.back("investment");
    },
    back(type) {
      if (type == "investment") {
        Toast.success("提交成功");
        setTimeout(() => {
          this.$router.go(-1);
        }, 1000);
      } else if (this.draftId) {
        this.$router.go(-1);
      } else if (this.$route.query.toList) {
        this.$router.push({
          path: "/marketActivetyReport",
          query: {
            activityType: 0
          }
        });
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
      Toast.fail({
        duration: 3000,
        message: msgType == "message" ? message : msg,
        className: "start-toast-style"
      });
    },
    saveDraft() {
      Toast.success("草稿保存成功");
    },
    async handleBefore() {
      const formDataStr = await getOnlineFormData();
      const formDataObj = JSON.parse(formDataStr);
      if (formDataObj && !!formDataObj.dyfo_ad_subsidy_assp_ba) {
        return new Promise(resolve => {
          this.$dialog
            .confirm({
              message:
                "请如实填报，对于存在弄虚作假行为、骗取、虚报集团费用补贴的，将按《欧派家居集团经销商补贴稽查管理规定》最新版本进行严肃处理。"
            })
            .then(() => {
              resolve(true);
            })
            .catch(() => {
              resolve(false);
            });
        });
      }
      return true;
    },
    onLoadDetail(detail) {
      this.detail = detail;
      this.$forceUpdate();
    }
  },
  created() {
    const { flowKey, draftId, type } = this.$route.query;
    this.flowKey = flowKey;
    this.draftId = draftId;
    if (type == "investment") {
      this.isDraft = false;
    }
  }
});
</script>
<style lang="scss" scoped>
.start-form {
  height: 100vh;
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
.content {
  box-shadow: 0px -1px 6px 2px #eee;
}
.flow-action,
.process-start {
  position: sticky;
  bottom: 0;
  left: 0;
  width: calc(100% - 10px);
  margin-left: 5px;
}
</style>
<style>
.start-toast-style {
  width: 60%;
}
</style>

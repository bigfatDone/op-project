<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{
          (detail && detail.processInstanceName) || "活动申请"
        }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="page-content">
      <template v-if="detail">
        <form-content
          :formDetail="detail"
          type="H5"
          @onLoadDetail="onLoadDetail"
        />
        <process-start
          v-if="formHtml"
          :flowKey="flowKey"
          :draftId="draftId"
          :formHtml="detail"
          :gatewayPath="detail.formDataGateway"
          @handle-success="back"
          @handle-error="onError"
          @handle-back="back"
          @handle-draft="handleDraft"
        />
        <div style="height: 80px;"></div>
      </template>
    </div>
    <!--    <div class="page-content" v-else>-->
    <!--      <form-content-->
    <!--        :flowKey="flowKey"-->
    <!--        type="H5"-->
    <!--        @onLoadDetail="onLoadDetail"-->
    <!--      />-->
    <!--      <process-start-->
    <!--        v-if="formHtml"-->
    <!--        :flowKey="flowKey"-->
    <!--        :draftId="draftId"-->
    <!--        :formHtml="formHtml"-->
    <!--        @handle-success="back"-->
    <!--        @handle-error="onError"-->
    <!--        @handle-back="back"-->
    <!--        @handle-draft="handleDraft"-->
    <!--      />-->
    <!--      <div style="height: 80px;"></div>-->
    <!--    </div>-->
  </div>
</template>

<script>
import { Sticky, Toast, GoodsActionButton } from "vant";
import Vue from "vue";
import req from "@/request";

Vue.use(Sticky);
Vue.use(GoodsActionButton);
export default {
  name: "applicationTask",
  data() {
    return {
      businessKey: null,
      instId: null,
      draftId: null,
      detail: null,
      flowKey: null,
      formHtml: null,
      formValue: {}
    };
  },
  mounted() {
    this.businessKey = this.$route.query.businessKey;
    this.instId = this.$route.query.instId;
    this.flowKey = this.$route.query.flowKey;
    if (this.$route.query.fromType === "DRAFT") {
      this.fetchDraftDetail();
    } else {
      this.fetchData();
    }
  },
  methods: {
    async fetchDraftDetail() {
      const { status, data } = await req
        .get(`${window.apiageway}/comprehensive/activityInstance/draft`, {
          id: this.$route.query.id,
          clientType: "H5"
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    },
    async fetchData() {
      const { status, data } = await req
        .get(`${window.apiageway}/comprehensive/activity/formDetail`, {
          id: this.$route.query.id,
          draftId: this.$route.query.draftId
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    },
    back() {
      this.$router.back();
    },
    // 获取详情，避免再次调用接口获取
    onLoadDetail(formHtml) {
      this.formHtml = formHtml;
      console.log(this.formHtml.formDataGateway);
    },
    onError(message, msgType) {
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let msg;
      if (user.attributes.orgId == "1") {
        msg = `${message}请联系事业部制度管理员!`;
      } else {
        msg = `${message}请联系商场管理员!`;
      }
      Toast.fail({
        duration: 3000,
        message: msgType === "message" ? message : msg,
        className: "start-toast-style"
      });
    },
    handleBefore() {},
    handleDraft() {
      Toast.success("草稿保存成功");
    }
  },
  created() {
    const { flowKey, draftId } = this.$route.query;
    this.flowKey = flowKey;
    this.draftId = draftId;
  }
};
</script>

<style lang="scss" scoped>
.page {
  &-content {
    padding: 10px 10px 60px;
  }
  ::v-deep .van-button {
    border-radius: 0 !important;
    margin: 0;
  }
  ::v-deep .van-goods-action {
    height: 40px;
  }
  ::v-deep {
    .form-content__header {
      display: none;
    }
    .form-content__container {
      margin-top: 0;
    }
    .process-start {
      padding: 1em 0;
      width: 100%;
      box-sizing: border-box;
      left: 0;
      bottom: 0;
      .el-button--small {
        padding: 15px 15px;
        font-size: 14px;
        border-radius: 3px;
        width: 30%;
      }
    }
  }
  .action-group {
    background-color: #ffffff;
    position: sticky;
    left: 0;
    bottom: 0;
    z-index: 99;
    display: flex;
    flex: 1;
    width: 100%;
    padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
    padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
  }
}
</style>

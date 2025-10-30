<template>
  <div class="start">
    <HeaderBar>
      <span slot="title">问题反馈</span>
    </HeaderBar>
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
      :gatewayPath="(detail && detail.formDataGateway) || ''"
      @handle-success="handleSuccess"
      @handle-error="onError"
      @handle-back="back"
      @handle-draft="handleDraft"
    >
      <template #button="{controller}">
        <el-button type="primary" @click="continueFeedback(controller)"
          >继续反馈</el-button
        >
      </template>
    </process-start>
  </div>
</template>
<script>
import { defineComponent, ref, getCurrentInstance } from "vue-demi";
import { Dialog } from "vant";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import useScan from "@/views/qualityFeedback/composables/useScan";
import { getOnlineFormData } from "@oppein/op-web-form";
import { Toast } from "vant";
export default defineComponent({
  setup() {
    const route = useRoute();
    const router = useRouter();
    const { openScan } = useScan();
    const vm = getCurrentInstance();

    // const { account } = useUserInfo();

    const detail = ref(null);
    const flowKey = ref(null);
    const flowId = ref("");
    const draftId = ref("");

    function back() {
      router.go(-1);
    }

    function onError(message, msgType) {
      console.log(message);
    }

    async function handleSuccess(data) {
      if (doContinueFeedback.value) {
        doContinueFeedback.value = false;
        return;
      }
      router.replace({
        name: "qualityFeedbackList"
      });
      // const formDataStr = await getOnlineFormData(true);
      // const formData = JSON.parse(formDataStr);
      // if (
      //   formData.dyfo_installation_feedback &&
      //   formData.dyfo_installation_feedback.prob_handler_no
      // ) {
      //   // 如果当前处理人在问题责任人中，责提示用户是否需要直接到问题处理页面
      //   const probHandlerNo =
      //     formData.dyfo_installation_feedback.prob_handler_no;
      //   if (probHandlerNo.indexOf(account.value) > -1) {
      //     // TODO: 好像不太行。。。
      //     Dialog.confirm({
      //       title: "问题处理",
      //       message: "当前处理人在问题责任人中，是否需要直接到问题处理页面？"
      //     })
      //       .then(() => {
      //         router.replace({
      //           path: "/flowTask",
      //           query: {
      //             taskId: "",
      //             instId: ""
      //           }
      //         });
      //       })
      //       .catch(() => {
      //         // on cancel
      //       });
      //   } else {
      //     router.replace({
      //       name: "qualityFeedbackList"
      //     });
      //   }
      // }
    }

    function onLoadDetail(data) {
      detail.value = data;
      vm.proxy.$forceUpdate();
    }

    const doContinueFeedback = ref(false);
    async function continueFeedback(controller) {
      Dialog.confirm({
        title: "继续反馈",
        message: "点击确认后将会提交本次反馈,确认继续反馈吗？"
      })
        .then(async () => {
          doContinueFeedback.value = true;
          await controller.start();
          router.go(-1);
          await openScan();
        })
        .catch(() => {
          // on cancel
        });
    }

    function handleDraft() {
      Toast.success("草稿保存成功");
    }
    flowKey.value = route.query.flowKey;
    draftId.value = route.query.draftId;

    return {
      detail,
      flowKey,
      flowId,
      draftId,
      back,
      onError,
      handleSuccess,
      onLoadDetail,
      continueFeedback,
      handleDraft
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep .form-content__header {
  display: none;
}
::v-deep .form-content__container {
  margin-top: 8px;
}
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

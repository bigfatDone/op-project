<template>
  <el-container>
    <el-main>
       <form-content
      class="start-form"
      :flowKey="flowKey"
      :draftId="draftId"
      @on-load-detail="onLoadDetail"
    ></form-content>
    <process-start
      class="process-start"
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      :gatewayPath="(detail && detail.formDataGateway) || ''"
      @handle-success="back"
      @handle-error="onError"
      @handle-draft="saveDraft"
      @handle-back="back"
    ></process-start>
    </el-main>
  </el-container>
</template>

<script>
export default {
  name: 'Start',
  data() {
    return {
      flowId: null,
      flowKey: null,
      draftId: null,
      detail: null
    };
  },
  created() {
    const { flowId, flowKey, draftId } = this.$route.query;
    this.flowId = flowId;
    this.flowKey = flowKey;
    this.draftId = draftId;
  },
  methods: {
    onError(message) {
      this.__Error(message);
    },
    back(message) {
      message && this.__Success( message);
      this.$router.back();
    },
    onLoadDetail(detail) {
      console.log('onload????')
      this.detail = detail;
      this.$forceUpdate();
    },
    saveDraft() {
      this.__Success('保存草稿成功！')
    }
  },
};
</script>

<style scoped></style>

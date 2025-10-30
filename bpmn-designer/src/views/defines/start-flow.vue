<template>
  <div class="start-flow">
    <form-content :flowKey="flowKey" :draftId="draftId" :type="platform"></form-content>
    <process-start
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      @handle-success="onSubmit"
      @handle-back="customBack"
      @handle-draft="onSaveDraft"
    ></process-start>
  </div>
</template>

<script>
import Mixin from '../mixin';
import WXAuth from "@/views/mixins/WXAuth";

export default {
  name: 'start-flow',
  mixins: [Mixin, WXAuth],
  data() {
    return {
      flowKey: null,
      flowId: null,
      draftId: null,
    };
  },
  created() {
    const { flowKey, flowId, draftId } = this.$route.query;
    this.flowKey = flowKey;
    this.flowId = flowId;
    this.draftId = draftId;
  },
  methods: {
    back() {
      this.$router.back();
    },
    onSaveDraft() {
      this.__Success( '保存草稿成功！');
    },
    onSubmit() {
      this.__Success( '提交成功！');
      this.customBack();
    },
  },
};
</script>

<style lang="scss" scoped>
.start-flow {
  padding-bottom: 40px;
  box-sizing: border-box;
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  .process-start {
    border-top: solid 1px #ededed;
  }
}
::v-deep {
  .form-content__container {
    padding: 0 10px;
  }
}
</style>

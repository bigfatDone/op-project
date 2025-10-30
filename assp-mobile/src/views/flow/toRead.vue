<template>
  <div v-if="detail" class="done">
    <form-content
      :instId="detail.processInstanceId"
      :readOnly="true"
      toReader
    ></form-content>
    <flow-record
      ref="flowRecord"
      :instId="detail.processInstanceId"
    ></flow-record>
    <div style="height:300px"></div>
    <flow-action
      class="flow-action"
      :toReadId="toReadId"
      :taskId="detail.taskId"
      :instId="detail.processInstanceId"
      @handle-success="reload"
    />
  </div>
</template>
<script>
import miopFlowCenter from "../../api/miopFlowCenter";
export default {
  name: "read-detail",
  data() {
    return {
      detail: null,
      toReadId: null
    };
  },
  mounted() {
    this.toReadTaskDetail();
  },
  methods: {
    async toReadTaskDetail() {
      const { toReadId } = this.$route.query || { toReadId: null };
      this.toReadId = toReadId;
      const res = await miopFlowCenter.getReadDetailById(toReadId);
      this.detail = res;
    },
    async reload() {
      this.$router.back();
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
.done {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
</style>

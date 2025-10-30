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
    <flow-diagram :instId="detail.processInstanceId"></flow-diagram>
    <div style="height:300px"></div>
    <!-- <flow-diagram :instId="detail.processInstanceId"></flow-diagram> -->
    <flow-action
      :toReadId="toReadId"
      :taskId="detail.taskId"
      :instId="detail.processInstanceId"
      @handle-success="reload"
    />
  </div>
</template>
<script>
import flowCenterApi from "@/api/flowCenter";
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
      const loading = this.__Loading();
      const res = await flowCenterApi
        .getReadDetailById(toReadId)
        .finally(() => loading.close());
      this.detail = res;
    },
    async reload() {
      this.$router.back();
      // await this.toReadTaskDetail();
      // await this.$refs.flowRecord.getCommentList();
      // await this.$forceUpdate();
    }
  }
};
</script>
<style scope>
.done {
  margin-top: -20px;
}
</style>

<template>
  <div>
    <div v-if="detail && !noPermission" class="done">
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
    <div v-else-if="noPermission">
      暂无权限查看
    </div>
  </div>
</template>
<script>
import flowCenterApi from "@/api/flowCenter";
import CurrentUser from "@/currentUser.js";
export default {
  name: "read-detail",
  data() {
    return {
      detail: null,
      toReadId: null,
      noPermission: false
    };
  },
  mounted() {
    // this.toReadTaskDetail();
    this.getToReadDetailViewTaskId();
  },
  methods: {
    async getToReadDetailViewTaskId() {
      const res = await flowCenterApi.getToReadList(
        CurrentUser.currentUser().id
      );
      if (res.status && res.data) {
        const records = res.data.records;
        const assignToMe = records.filter(
          x => x.taskId === this.$route.query.taskId
        );
        if (assignToMe.length > 0) {
          const toReadId = assignToMe[0].id;
          this.toReadId = toReadId;
          const loading = this.__Loading();
          const res = await flowCenterApi
            .getReadDetailById(toReadId)
            .finally(() => loading.close());
          this.detail = res;
        } else {
          this.noPermission = true;
        }
      }
    },
    async toReadTaskDetail() {
      const { taskId, senderId } = this.$route.query;
      const list = await flowCenterApi.listCreatorToReadTask({
        creatorId: senderId,
        taskId: taskId
      });
      const assignToMe = list.filter(
        x => x.handleUserId === CurrentUser.currentUser().id
      );
      if (assignToMe.length > 0) {
        const toReadId = assignToMe[0].id;
        this.toReadId = toReadId;
        const loading = this.__Loading();
        const res = await flowCenterApi
          .getReadDetailById(toReadId)
          .finally(() => loading.close());
        this.detail = res;
      } else {
        this.noPermission = true;
      }
    },
    async reload() {
      this.$router.back();
    }
  }
};
</script>
<style scope>
.done {
  margin-top: -20px;
}
</style>

<template>
  <div>
    <div v-if="detail && !noPermission" class="done">
      <form-content
        :instId="detail.processInstanceId"
        :readOnly="true"
        toReader
        type="H5"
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
    <div v-else-if="noPermission">
      暂无权限查看
    </div>
  </div>
</template>
<script>
import miopFlowCenter from "../../api/miopFlowCenter";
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
    this.toReadTaskDetail();
  },
  methods: {
    async toReadTaskDetail() {
      const { taskId, senderId } = this.$route.query;
      const list = await miopFlowCenter.listCreatorToReadTask({
        creatorId: senderId,
        taskId: taskId
      });
      const assignToMe = list.filter(
        x => x.handleUserId === CurrentUser.currentUser().id
      );
      if (assignToMe.length > 0) {
        const toReadId = assignToMe[0].id;
        this.toReadId = toReadId;
        const res = await miopFlowCenter.getReadDetailById(toReadId);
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

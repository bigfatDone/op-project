<template>
  <div class="flow-tasks-page">
    <flow-tasks
      :can-add-transfer="hasPermission('subsidy_add_transfer')"
      :handle-task="handleTask"
    />
  </div>
</template>
<script>
import Permission from "@/mixins/permission";
export default {
  mixins: [Permission],
  methods: {
    handleTask(row) {
      this.$router.push({
        name: "flowTask",
        query: {
          instId: row.processInstanceId,
          taskId: row.taskId,
          m: "c"
        }
      });
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .flow-action {
  width: 100% !important;
}
.flow-tasks-page ::v-deep .el-form-item--small.el-form-item {
  margin-top: 0px;
}
</style>

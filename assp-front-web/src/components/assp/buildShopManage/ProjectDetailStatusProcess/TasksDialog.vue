<template>
  <el-dialog title="任务列表" :visible.sync="dialogVisible" width="95%">
    <el-table :data="tasks" style="width: 100%" border>
      <el-table-column type="index" label="编号" width="50"></el-table-column>
      <el-table-column prop="name" label="任务名称">
        <template slot-scope="scope">
          <div class="title" @click="navigateTo(scope.row)">
            {{ scope.row.name }}
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="projectTaskProcessBizName"
        label="任务责任人"
        width="120"
      ></el-table-column>
      <el-table-column prop="status" label="状态" width="100">
        <template slot-scope="scope">
          <span>{{ scope.row.status | taskStatusLabel }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="arriveDt" label="任务到达时间" width="160">
        <template slot-scope="scope">
          <span>{{ scope.row.arriveDt | formatTime }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="finishDt" label="任务预计完成时间" width="160">
        <template slot-scope="scope">
          <span>{{ scope.row.finishDt | formatTime }}</span>
        </template>
      </el-table-column>
      <el-table-column
        prop="actualFinishDt"
        label="任务实际完成时间"
        width="160"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.actualFinishDt | formatTime }}</span>
        </template></el-table-column
      >
      <el-table-column
        prop="spendDays"
        label="任务预计花费时间(天)"
        width="160"
      ></el-table-column>
      <el-table-column
        prop="actualSpendDays"
        label="任务实际花费时间(天)"
        width="160"
      ></el-table-column>
      <el-table-column
        prop="overdue"
        label="任务是否逾期"
        width="110"
        align="center"
      >
        <template slot-scope="scope">
          <span>{{ scope.row.overdue | overdueLabel }}</span>
        </template></el-table-column
      >
      <el-table-column
        prop="overdueDays"
        label="任务逾期时间(天)"
        width="180"
      ></el-table-column>
      <el-table-column prop="id" label="任务编号" width="180"></el-table-column>
    </el-table>
    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">关闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import {
  formatTime,
  taskStatusLabel
} from "@/components/assp/buildShopManage/ProjectDetailStatusProcess/filters";

export default {
  name: "TasksDialog",
  filters: {
    taskStatusLabel,
    formatTime,
    overdueLabel(overdue) {
      switch (overdue) {
        case 0:
          return "否";
        case 1:
          return "是";
        default:
          return "";
      }
    }
  },
  data() {
    return {
      dialogVisible: false,
      tasks: []
    };
  },
  methods: {
    show(tasks) {
      if (!tasks || !tasks.length) return;
      this.tasks = tasks;
      this.dialogVisible = true;
    },
    navigateTo(row) {
      this.$emit("navigateTo", row);
    }
  }
};
</script>

<style scoped>
.title {
  color: var(--primary-color);
  font-weight: 600;
}
.title:hover {
  text-decoration: underline solid;
  cursor: pointer;
}
</style>

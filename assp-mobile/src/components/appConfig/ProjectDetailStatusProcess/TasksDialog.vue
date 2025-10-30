<template>
  <van-popup
    v-model="dialogVisible"
    position="bottom"
    closeable
    style="height: 100vh;"
  >
    <van-nav-bar
      title="任务列表"
      left-text="返回"
      left-arrow
      @click-left="dialogVisible = false"
    />
    <van-collapse v-model="taskId">
      <van-collapse-item
        :title="item.name"
        :name="item.id"
        v-for="(item, index) in tasks"
        :key="index"
      >
        <van-cell-group
          @click="navigateTo(item)"
          style="display: flex; flex-direction: column;"
        >
          <van-cell title="任务名称" :value="item.name" />
          <van-cell
            title="任务责任人"
            :value="item.projectTaskProcessBizName"
          />
          <van-cell title="状态" :value="item.status | taskStatusLabel" />
          <van-cell title="任务到达时间" :value="item.arriveDt | formatTime" />
          <van-cell
            title="任务预计完成时间"
            :value="item.finishDt | formatTime"
          />
          <van-cell
            title="任务实际完成时间"
            :value="item.actualFinishDt | formatTime"
          />
          <van-cell title="任务预计花费时间(天)" :value="item.spendDays" />
          <van-cell
            title="任务实际花费时间(天)"
            :value="item.actualSpendDays"
          />
          <van-cell title="任务是否逾期" :value="item.overdue | overdueLabel" />
          <van-cell title="任务逾期时间(天)" :value="item.overdueDays" />
          <van-cell title="任务编号" :value="item.id" />
          <el-button type="primary" style="" plain>查看详情</el-button>
        </van-cell-group>
      </van-collapse-item>
    </van-collapse>
  </van-popup>
</template>

<script>
import { formatTime, statusLabel, taskStatusLabel } from "./filters";
import { Popup, NavBar, Collapse, CollapseItem, CellGroup, Cell } from "vant";
import Vue from "vue";
Vue.use(Popup);
Vue.use(NavBar);
Vue.use(Collapse);
Vue.use(CollapseItem);
Vue.use(CellGroup);
Vue.use(Cell);
export default {
  name: "TasksDialog",
  filters: {
    statusLabel,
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
      tasks: [],
      taskId: []
    };
  },
  methods: {
    show(tasks) {
      if (!tasks || !tasks.length) return;
      this.tasks = tasks;
      this.dialogVisible = true;
      this.taskId = this.tasks.map(item => item.id);
    },
    navigateTo(row) {
      this.$emit("navigateTo", row);
    }
  }
};
</script>

<style lang="scss" scoped>
.title {
  color: var(--primary-color);
  font-weight: 600;
}
.title:hover {
  text-decoration: underline solid;
  cursor: pointer;
}
::v-deep {
  .el-dialog {
    height: 100vh;
  }
  .el-button {
    margin-left: auto;
    margin-top: 5px;
    margin-bottom: 5px;
    padding: 6px 20px;
  }
  .van-cell {
    padding: 6px 16px;
  }
  .van-collapse-item__title {
    background-color: #f5f5f5;
  }
  .van-nav-bar__text,
  .van-nav-bar .van-icon {
    color: var(--primary-color);
  }
}
</style>

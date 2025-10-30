<template>
  <div>
    <div class="taskBox">
      <div>
        当前任务：<span class="task">{{ taskStatus.task }}</span>
      </div>
      <div>
        <el-button type="text" @click="toProjectDetail()"
          >查看项目详情</el-button
        >
      </div>
    </div>
    <div class="taskStatusBox">
      <div class="statusBox">
        <div>当前状态</div>
        <div class="">
          <i
            class="roundIcon"
            :class="{
              'el-icon-warning warningIcon': taskStatus.status === '未到达',
              'el-icon-remove romoveIcon': taskStatus.status === '未处理',
              'el-icon-success successIcon': taskStatus.status === '已处理'
            }"
          ></i>
        </div>
        <div class="fontBold">{{ taskStatus.status }}</div>
        <div><i class="el-icon-time"></i>任务到达时间</div>
        <div class="fontBold000">{{ taskStatus.taskArrivalTime }}</div>
      </div>
      <div class="taskOwnerBox">
        <div>任务负责人</div>
        <el-tag color="#BFBF00">{{
          (taskStatus.taskOwner && taskStatus.taskOwner[0]) || "-"
        }}</el-tag>
        <div class="fontBold">{{ taskStatus.taskOwner }}</div>
        <div><i class="el-icon-time"></i>任务预计完成时间</div>
        <div class="fontBold000">{{ taskStatus.taskEstimateTime }}</div>
        <div class="layOverSuspendTime">
          <span class="layOverTime">延期：{{ taskStatus.layOverTime }}天</span>
          <span>暂停：{{ taskStatus.suspendTime }}天</span>
        </div>
        <div>
          <span class="originalIcon">原</span
          ><span>{{ taskStatus.originalTime }}</span>
        </div>
      </div>
      <div class="taskTimeBox">
        <div>已花费</div>
        <el-tag color="#F59A23">{{ taskStatus.taskTime || 0 }}</el-tag>
        <div class="fontBold">{{ taskStatus.taskTime || 0 }}天</div>
        <div><i class="el-icon-time"></i>任务实际完成时间</div>
        <div class="fontBold000">{{ taskStatus.taskActualCompletionTime }}</div>
      </div>
      <div class="remainingTimeBox" v-if="!taskStatus.overdueTime">
        <div>还剩余</div>
        <el-tag color="#D9001B">{{ taskStatus.remainingTime || 0 }}</el-tag>
        <div class="fontBold">{{ taskStatus.remainingTime || 0 }}天</div>
        <div><i class="el-icon-time"></i>按模型完成时间</div>
        <div class="fontBold000">{{ taskStatus.taskCompletionTime }}</div>
        <div>(超时会对后面所有责任人进行预警)</div>
      </div>
      <div class="overdueTimeBox" v-else>
        <div>已逾期</div>
        <el-tag color="#D9001B">{{ taskStatus.overdueTime || 0 }}</el-tag>
        <div><i class="el-icon-time"></i>按模型完成时间</div>
        <div class="fontBold">{{ taskStatus.taskCompletionTime }}</div>
        <div>(超时会对后面所有责任人进行预警)</div>
      </div>
    </div>
    <div v-if="isGetOrderData">
      <el-collapse v-model="activeNames">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            订单信息
          </template>
          <orderList orderType="task" @updata="updata"></orderList>
        </el-collapse-item>
      </el-collapse>
    </div>
  </div>
</template>

<script>
import utils from "@/hotent-ui-util.js";
import { mapState } from "vuex";
import orderList from "./components/orderList";
export default {
  name: "EipTaskStatusSelector",
  components: {
    orderList
  },
  props: {
    validate: [String, Object],
    value: [String, Array, Object],
    name: String,
    permission: String,
    config: [String, Object]
  },
  data() {
    return {
      taskStatus: {
        task: "", // 任务名称
        status: "", // 状态
        taskArrivalTime: "",
        taskOwner: "", // 责任人
        taskEstimateTime: "",
        layOverTime: "",
        suspendTime: "",
        originalTime: "",
        taskTime: "", // 花费时间
        taskActualCompletionTime: "",
        remainingTime: "", // 还剩余
        taskCompletionTime: "",
        overdueTime: "", // 已逾期
        projectTemplateId: "",
        projectInstanceId: "",
        orgId: ""
      },
      isGetOrderData: false,
      activeNames: "1"
    };
  },
  computed: {
    ...mapState({
      taskDetail: state => state.ssms.taskDetail
    })
  },
  async mounted() {
    this.getTaskStatusData();
    if (this.taskDetail.orderEnable === "POSITIVE") {
      this.isGetOrderData = true;
    }
  },
  methods: {
    updata() {
      this.$emit("input", String(Math.random()));
    },
    getTaskStatusData() {
      for (let key in this.taskStatus) {
        this.taskStatus[key] = utils.getValueByConfigKey(
          this,
          this.config,
          key
        );
      }
    },
    toProjectDetail() {
      const { projectTemplateId, projectInstanceId, orgId } = this.taskStatus;
      this.$router.push({
        path: `/BSProjectDetail/${projectTemplateId}/${projectInstanceId}/${orgId}`
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.taskBox {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  padding-left: 20px;
  padding-bottom: 10px;
  .task {
    font-weight: bold;
  }
}
.taskStatusBox {
  display: flex;
  .statusBox,
  .taskOwnerBox,
  .taskTimeBox,
  .remainingTimeBox,
  .overdueTimeBox {
    flex: 1;
    text-align: center;
    .roundIcon {
      font-size: 32px;
      color: #95f204;
    }
    .romoveIcon {
      color: #95f204;
    }
    .successIcon {
      color: #70b603;
    }
    .warningIcon {
      color: #caf982;
    }
    .layOverSuspendTime {
      .layOverTime {
        padding-right: 30px;
      }
    }
    .originalIcon {
      font-size: 12px;
      padding: 6px 7px 4px 7px;
      border-radius: 30px;
      background-color: #ccc;
      color: #fff;
      margin-right: 5px;
    }
    .fontBold {
      font-weight: bold;
    }
    .fontBold000 {
      color: #000;
      font-weight: bold;
    }
  }
}
</style>
<style>
.appForm .taskStatusBox .el-tag {
  color: #fff;
  border-radius: 99px;
}
</style>

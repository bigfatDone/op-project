<template>
  <div class="EipTaskStatusSelector" ref="eipTaskStatusSelector">
    <div class="taskName">{{ task.name }}</div>
    <el-form label-width="160px">
      <el-collapse v-model="activeNames">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            任务信息
          </template>
          <div>
            <el-form-item
              v-for="(item, index) in taskStatus"
              v-if="isShow(item)"
              :key="index"
              :label="item.label"
              :style="elFormItemStyle(index)"
            >
              <span>{{ item.value }}{{ item.unity }}</span>
            </el-form-item>
          </div>
        </el-collapse-item>
      </el-collapse>
      <el-collapse v-if="isGetOrderData" v-model="orderActiveNames">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            订单信息
          </template>
          <orderList orderType="task"></orderList>
        </el-collapse-item>
      </el-collapse>
    </el-form>
  </div>
</template>

<script>
import utils from "@third-part/hotent-ui/src/utils.js";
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
      activeNames: "1",
      task: {
        key: "task",
        name: ""
      },
      taskStatus: [
        { label: "当前状态", key: "status", value: "" },
        { label: "任务负责人", key: "taskOwner", value: "" },
        { label: "已花费", key: "taskTime", value: "", unity: "天" },
        { label: "还剩余", key: "remainingTime", value: "", unity: "天" },
        { label: "已逾期", key: "overdueTime", value: "", unity: "天" },
        { label: "任务到达时间", key: "taskArrivalTime", value: "" },
        { label: "任务预计完成时间", key: "taskEstimateTime", value: "" },
        { label: "原：任务预计完成时间", key: "originalTime", value: "" },
        { label: "延期", key: "layOverTime", value: "", unity: "天" },
        { label: "暂停", key: "suspendTime", value: "", unity: "天" },
        {
          label: "任务实际完成时间",
          key: "taskActualCompletionTime",
          value: ""
        },
        { label: "按模型应完成时间", key: "taskCompletionTime", value: "" }
      ],
      isGetOrderData: false,
      orderActiveNames: "1"
    };
  },
  computed: {
    ...mapState({
      taskDetail: state => state.ssms.taskDetail
    })
  },
  mounted() {
    this.getTaskStatusData();
    if (this.taskDetail.orderEnable === "POSITIVE") {
      this.isGetOrderData = true;
    }
  },
  watch: {
    value() {
      this.getTaskStatusData();
    }
  },
  methods: {
    isShow(item) {
      const hadOverdueTime = this.taskStatus.find(
        x => x.key === "overdueTime" && x.value
      );
      if (item.key === "remainingTime" && hadOverdueTime) {
        return false;
      } else if (item.key === "overdueTime" && !hadOverdueTime) {
        return false;
      }
      return true;
    },
    elFormItemStyle(index) {
      if (index === 0) {
        return `padding: 0 0 5px 0 !important`;
      } else if (index === this.taskStatus.length - 1) {
        return `padding: 5px 0 0 0 !important`;
      } else {
        return `padding: 5px 0 !important`;
      }
    },
    getTaskStatusData() {
      this.task.name = utils.getValueByConfigKey(
        this,
        this.config,
        this.task.key
      );
      this.taskStatus.forEach(item => {
        item.value = utils.getValueByConfigKey(this, this.config, item.key);
      });
    }
  }
};
</script>

<style lang="scss" scoped>
.EipTaskStatusSelector {
  .taskName {
    text-align: center;
    font-weight: bold;
    background-color: #eee;
  }
}
</style>
<style lang="scss">
.EipTaskStatusSelector {
  .el-form-item__label {
    color: #100a0a;
  }
  .el-collapse,
  .el-collapse-item__header,
  .el-collapse-item__wrap {
    border-bottom: unset;
  }
  .el-collapse-item__content {
    padding-bottom: 0px !important;
  }
}
</style>

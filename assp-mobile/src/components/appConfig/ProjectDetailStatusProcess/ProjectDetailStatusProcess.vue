<template>
  <div>
    <div class="status-box" ref="statusBox">
      <div
        ref="statusBoxItem"
        class="status-box__item"
        v-for="(item, index) in nodeList"
        :key="index"
        @click="onNode(item, index)"
      >
        <div class="status-box__item-info">
          <div
            :class="[
              'duration-status',
              'duration-status' +
                getDurationStatusClassType(item.durationStatus)
            ]"
          >
            {{ item.actualDurationDays || "" }}
          </div>
          <div class="node">
            <div
              :class="[`node-text${getStatusClassType(item.status)}`]"
              v-if="item.name"
            >
              {{ item.name }}
            </div>
          </div>
          <NodeShape
            :type="shapeType(item.status)"
            :status-class-name="getStatusClassType(item.status)"
            :line-width="item.width"
          />
          <div
            class="label"
            :class="['label', `${getStatusClassType(item.status, 'label')}`]"
          >
            {{ item.status | statusLabel
            }}{{
              ["PROCESSING", "DELAY"].includes(item.status)
                ? `(${item.completeTaskNum || 0}/${item.taskNum || 0})`
                : ""
            }}
          </div>
          <div :class="['date', `date${getStatusClassType(item.status)}`]">
            {{ item.comletedTime | formatTime("LL") }}
          </div>
          <i
            :class="[
              'el-icon-caret-bottom',
              `warning${getStatusClassType(item.status)}`
            ]"
            ><span v-if="item.status === 'DELAY'">超期预警</span></i
          >
        </div>
      </div>
    </div>
    <TasksDialog ref="tasksDialog" @navigateTo="navigateTo" />
  </div>
</template>

<script>
import NodeShape from "./NodeShape.vue";
import TasksDialog from "./TasksDialog.vue";
import {
  COMPLETED,
  END,
  START,
  TO_DO,
  PROCESSING,
  DELAY,
  ON_TIME,
  AHEAD,
  PAUSE,
  TERMINATED
} from "./constant";
import { formatTime, statusLabel } from "./filters";
export default {
  name: "ProjectDetailStatusProcess",
  components: { NodeShape, TasksDialog },
  props: {
    flowId: String,
    progressChart: Object
  },
  filters: {
    statusLabel,
    formatTime
  },
  data() {
    return {
      dialogVisible: false,
      statusBoxWidth: 0,
      nodeList: [],
      projectFlowType: null,
      tasks: [],
      scrollLeft: 0
    };
  },
  mounted() {
    this.refresh();
  },
  methods: {
    async refresh() {
      await this.getProgressChart();
      this.initStatusItemElWidth();
    },
    // 动态获取节点之间间距
    initStatusItemElWidth() {
      this.$nextTick(() => {
        if (window && window.getComputedStyle && this.$refs.statusBoxItem) {
          let preWidth;
          let canSet = false;
          const setScrollLeft = width => {
            if (canSet) {
              this.scrollLeft += width;
            }
          };
          this.nodeList = this.nodeList.map((val, index) => {
            const curEl = this.$refs.statusBoxItem[index];
            const nextEl = this.$refs.statusBoxItem[index + 1];
            if (!nextEl) return val;
            const curWidth = parseInt(window.getComputedStyle(curEl).width);
            const nextWidth = parseInt(window.getComputedStyle(nextEl).width);
            val._width = curWidth;
            canSet =
              val.status === START ||
              val.status === PROCESSING ||
              val.status === COMPLETED ||
              val.status === DELAY;
            if (preWidth && preWidth > nextWidth) {
              val.width = (isNaN(preWidth) ? 0 : preWidth) + "px";
              preWidth = null;
              setScrollLeft(preWidth);
            } else {
              let width = curWidth > nextWidth ? curWidth : nextWidth;
              preWidth = width;
              val.width = (isNaN(width) ? 0 : width) + "px";
              setScrollLeft(width);
            }
            return val;
          });
          const scrollLeft = this.scrollLeft - 120;
          this.$refs.statusBox.scrollTo(scrollLeft > 0 ? scrollLeft : 0, 0);
          this.$forceUpdate();
        }
      });
    },
    // 不同状态下样式名
    getStatusClassType(status, prefix = "") {
      if (status === TO_DO || status === START || status === END) return "";
      if (status === COMPLETED) return `${prefix}__success`;
      if ([PROCESSING, PAUSE, TERMINATED].includes(status))
        return `${prefix}__padding`;
      if (status === DELAY) return `${prefix}__danger`;
    },
    // 不同[durationStatus]状态下样式名
    getDurationStatusClassType(status, prefix = "") {
      if (status === ON_TIME) return "";
      if (status === AHEAD) return `${prefix}__success`;
      if (status === DELAY) return `${prefix}__danger`;
    },
    // 节点形状
    shapeType(status) {
      return status === START ? "start" : status === END ? "end" : "normal";
    },
    onNode(node) {
      // if ([START, END].includes(node.status)) return;
      if (!node.tasks || !Array.isArray(node.tasks) || !node.tasks.length) {
        return this.$message.info("暂无任务");
      }
      this.$refs.tasksDialog.show(node.tasks);
    },
    // 任务列表弹窗，标题点击回调
    navigateTo(row = {}) {
      this.$emit("navigateTo", {
        ...row,
        projectFlowType: this.projectFlowType
      });
    },
    async getProgressChart() {
      this.nodeList = this.progressChart.nodes;
      this.projectFlowType = this.progressChart.projectFlowType;
    }
  }
};
</script>

<style>
:root {
  --status-default-color: #909399;
  --status-success-color: #67c23a;
  --status--padding-color: #409eff;
  --status--danger-color: #f56c6c;
}
</style>
<style lang="scss" scoped>
.status-box {
  overflow-x: auto;
  padding: 20px 0 35px;
  white-space: nowrap;
  &::-webkit-scrollbar {
    width: 16px;
    height: 16px;
    background-color: #ededed;
    border-radius: 12px;
    cursor: pointer;
  }
  &::-webkit-scrollbar-track {
    -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.2);
    border-radius: 10px;
    background-color: #f5f5f5;
  }
  &::-webkit-scrollbar-thumb {
    border-radius: 10px;
    -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.2);
    background-color: var(--primary-color);
  }
  &__item {
    display: inline-block;
    padding: 0 15px;
    vertical-align: top;
    cursor: pointer;
    position: relative;
    &-info {
      height: 160px;
      display: flex;
      flex: 1;
      width: 100%;
      align-items: center;
      justify-content: flex-start;
      flex-direction: column;
      // 节点状态名称
      .label {
        height: 30px;
        line-height: 30px;
        color: var(--status-default-color);
        &__success {
          color: var(--status-success-color);
        }
        &__padding {
          color: var(--status--padding-color);
        }
        &__danger {
          color: var(--status--danger-color);
        }
      }
      .duration-status {
        @extend .label;
        color: #333333;
        &__success {
          color: var(--status-success-color);
        }
        &__danger {
          color: var(--status--danger-color);
        }
      }
      // 节点标题
      .node-text {
        padding: 3px 8px;
        border-radius: 6px;
        font-size: 12px;
        color: var(--status-default-color);
        border: solid 1px var(--status-default-color);
        max-width: 160px;
        white-space: normal;
        font-weight: 500;
      }
      .node {
        height: 66px;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 120px;
        &-text {
          @extend .node-text;
          &__success {
            @extend .node-text;
            color: var(--status-success-color);
            border: solid 1px var(--status-success-color);
          }
          &__padding {
            @extend .node-text;
            color: var(--status--padding-color);
            border: solid 1px var(--status--padding-color);
          }
          &__danger {
            @extend .node-text;
            color: var(--status--danger-color);
            border: solid 1px var(--status--danger-color);
          }
        }
      }
      // 时间
      .date {
        font-size: 12px;
        color: var(--status-default-color);
        height: 20px;
        vertical-align: bottom;
        display: flex;
        align-items: flex-end;
        &__success {
          color: var(--status-success-color);
        }
        &__padding {
          color: var(--status--padding-color);
        }
        &__danger {
          color: var(--status--danger-color);
        }
      }
    }
    // 预警样式
    .warning {
      display: none;
      &__success {
        display: none;
        color: var(--status-success-color);
      }
      &__padding {
        display: none;
        color: var(--status--padding-color);
      }
      &__danger {
        color: var(--status--danger-color);
        display: block !important;
        font-size: 20px;
        bottom: -15px;
        position: absolute;
        span {
          font-size: 12px;
          padding-right: 5px;
        }
      }
    }
    // 光标选中状态
    &:hover {
      .el-icon-caret-bottom {
        display: block;
        position: absolute;
        font-size: 20px;
        bottom: -15px;
      }
      .el-icon-caret-bottom,
      .label,
      .date,
      .node-text {
        font-weight: 600;
        color: var(--primary-color);
        border-color: var(--primary-color);
      }
      ::v-deep {
        .node-shape {
          &__start,
          &__end,
          &__rect {
            background-color: var(--primary-color) !important;
            border-color: var(--primary-color) !important;
            &__success,
            &__padding,
            &__danger {
              background-color: var(--primary-color) !important;
              border-color: var(--primary-color) !important;
            }
          }
        }
      }
    }
  }
}
</style>

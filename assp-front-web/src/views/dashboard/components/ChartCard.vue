<script>
import useDecorationSample from "@/views/dashboard/composables/useDecorationSample";

export default {
  name: "ChartCard",
  props: {
    chartDom: {
      type: Object,
      default: () => ({})
    },
    elementId: {
      type: String,
      default: ""
    },
    showNode: {
      type: Boolean,
      default: false
    }
  },
  mounted() {},
  methods: {
    getStyle(item) {
      if (!item || typeof item !== "string") return {};
      return {
        color:
          item.indexOf("%") !== -1 && item.replace("%", "") + 0 > 0
            ? "red"
            : "#333"
      };
    }
  }
};
</script>

<template>
  <el-card shadow="never" class="chart-card">
    <template #header>
      <div class="card-header">
        <div class="title">
          {{ `${chartDom.name}` }}
        </div>
        <div style="color: #999" v-if="chartDom && chartDom.summary">
          {{ chartDom.summary }}
        </div>
        <el-button
          v-if="showNode"
          type="primary"
          size="mini"
          @click="$emit('show', chartDom)"
          plain
          >查看各节点情况</el-button
        >
      </div>
    </template>
    <div
      :id="elementId"
      :ref="elementId"
      style="width: 100%; height: 320px;"
    ></div>
    <div style="padding-right: 10%">
      <el-table
        class="custom-border"
        border
        v-if="
          chartDom && chartDom.tableData && chartDom.tableData.data.length > 0
        "
        :data="chartDom.tableData.data"
      >
        <el-table-column
          v-for="(column, index) in chartDom.tableData.columns"
          :key="index"
          :label="column"
          align="center"
          :class-name="`custom-border${index}`"
          :width="index === 0 ? '160px' : null"
        >
          <template slot-scope="{ row }">
            <span :style="getStyle(row[index])"
              >{{ row[index] }} {{ row[index] === 1 ? "🥇" : "" }}</span
            ></template
          >
        </el-table-column>
      </el-table>
    </div>
  </el-card>
</template>

<style scoped lang="scss">
.chart-card + .chart-card {
  margin-top: 8px;
}
::v-deep .el-card__header {
  padding: 5px 20px;
}
::v-deep .el-table .cell {
  line-height: 12px;
}
::v-deep tr:nth-child(2) {
  td.el-table__cell {
    border-bottom: 1px solid #999 !important;
  }
}
::v-deep tr:first-child {
  td {
    border-top: 1px solid #999 !important;
  }
}
::v-deep tr td:first-child {
  .cell span {
    color: #93939c !important;
    font-weight: 400 !important;
    font-size: 12px;
  }
}
::v-deep tr td:not(:first-child) {
  .cell span {
    color: #333;
    font-size: 13px;
  }
}
::v-deep tr:nth-child(4) {
  td {
    border-bottom: 1px solid #999 !important;
  }
}
::v-deep .el-table--group,
.el-table--border {
  border: solid 1px #999 !important;
  //border-left: solid 1px #999 !important;
}
::v-deep .el-table thead .cell {
  font-weight: 400 !important;
  color: #717173 !important;
}
.card-header {
  display: flex;
  align-items: center;
  gap: 15px;
  & > .title {
    font-size: 14px;
    color: #333;
    padding-left: 6px;
    position: relative;
    &::before {
      content: "";
      display: inline-block;
      width: 2.5px;
      height: 14px;
      border-radius: 4px;
      background-color: var(--primary-color);
      margin-right: 5px;
      position: absolute;
      left: 0;
      top: 3px;
    }
  }
}
</style>

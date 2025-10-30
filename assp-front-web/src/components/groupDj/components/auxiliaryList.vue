<template>
  <div>
    <CommmonTable
      :tableData="tableData"
      :tableHeadList="tableHeadList"
      btnWarpWidth="210px"
      ref="djAuxiloaryTable"
    >
      <template v-slot="{ row }">
        <el-button type="text" @click="viewApplyDetail(row, 'applyDetail')"
          >查看</el-button
        >
        <el-button
          type="text"
          v-if="canDealTask(row)"
          @click="handleApplyDetail(row)"
          >处理</el-button
        >
      </template>
    </CommmonTable>
  </div>
</template>

<script>
import CommmonTable from "@/components/common/commonTabele/commonTable.vue";
import flow from "@/api/flow";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
export default {
  name: "costList",
  components: {
    CommmonTable
  },
  props: {
    tableData: {
      type: Array,
      default: () => []
    },
    auxiliaryFlowType: {
      type: String,
      default: ""
    }
  },
  computed: {
    tableHeadList() {
      return [
        {
          label: "标题",
          prop: "name",
          minWidth: 200,
          openUrl: true,
          handleOpenUrl: function(that, row, item) {
            console.log(that);
            that.$parent.viewApplyDetail(row, "applyDetail");
          }
        },
        {
          label: "辅助流程类型",
          prop: "processDefinitionName",
          width: 100
        },
        { label: "流程编号", prop: "id", width: 150 },
        {
          label: "状态",
          prop: "status",
          width: 100,
          render: (h, params) => {
            return h("span", {}, FLOW_CENTER_STATUS[params.row.status]);
          }
        },
        { label: "当前节点", prop: "groupTaskAliasName", width: 100 },
        { label: "当前审核人", prop: "groupUserName", width: 140 },
        { label: "申请人名称", prop: "starterUserName", width: 140 },
        {
          label: "申请时间",
          prop: "startTime",
          width: 200,
          formatType: "time",
          formatValue: "YYYY-MM-DD HH:mm:ss"
        }
      ];
    }
  },
  methods: {
    viewApplyDetail(row, routerName) {
      this.$router.push({
        name: routerName,
        query: {
          instId: row.id
        },
        params: {
          category: this.auxiliaryFlowType
        }
      });
    },
    canDealTask: function(row) {
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      if (row.finished) {
        return false;
      }
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        return false;
      }
      if (row.groupUserId) {
        const hasCurrentTaskUserId = row.groupUserId.indexOf(user.userId) > -1;
        return hasCurrentTaskUserId;
      } else {
        return false;
      }
    },
    handleApplyDetail: function(row) {
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        this.$message("该明细同时存在多个任务，请到代办任务处理");
      } else {
        this.$router.push({
          name: "flowTask",
          query: {
            taskId: row.groupTaskId,
            instId: row.id
          },
          params: {
            category: this.auxiliaryFlowType
          }
        });
      }
    }
  }
};
</script>

<style scoped></style>

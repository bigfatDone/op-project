<template>
  <div>
    <CommmonTable
      :tableData="tableData"
      :tableHeadList="tableHeadList"
      btnWarpWidth="300px"
      ref="djAdjustTable"
    >
      <template v-slot="{ row }">
        <el-button
          v-if="row.status === '2' && row.orderNo"
          type="warning"
          @click="viewBpmBill(row.processId)"
          size="small"
          plain
          >查看BPM单据
        </el-button>
        <el-button
          v-if="row.status === '3'"
          type="warning"
          @click="handelDetail(row)"
          size="small"
          plain
          >同步
        </el-button>
        <el-button
          v-if="
            row.settleType === 'DJ_BPM_NORMAL' &&
              !['2', '3'].includes(row.status) &&
              row.instStatus === 'draft'
          "
          type="warning"
          @click="editAdjustment(row, 'account')"
          size="small"
          plain
          >发起结算单
        </el-button>
        <el-button
          v-if="row.settleType === 'DJ_BPM_NORMAL' && row.status === '2'"
          type="warning"
          @click="openAdjustment(row, 'adjust')"
          size="small"
          plain
          >发起调整单
        </el-button>
      </template>
    </CommmonTable>
  </div>
</template>

<script>
import CommmonTable from "@/components/common/commonTabele/commonTable.vue";
import flow from "@/api/flow";
import moment from "moment";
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
    isDjOrderBpm: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    tableHeadList() {
      let tableHeader = [];
      if (this.isDjOrderBpm) {
        tableHeader = [
          {
            prop: "instSubject",
            label: "标题",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.instId + "/request");
            }
          },
          { prop: "settleInstId", label: "流程编码" },
          { prop: "businessOnline", label: "所属事业部" },
          { prop: "djTypeName", label: "点将类型" },
          {
            prop: "settleType",
            label: "结算类型",
            render: (h, params) => {
              const settleTypeMap = {
                DJ_BPM_NORMAL: "正常结算",
                DJ_BPM_ADJUST: "调整结算"
              };
              return h("span", {}, settleTypeMap[params.row.settleType]);
            }
          },
          { prop: "adjustType", label: "调整单类型" },
          { prop: "attachmentInfo", label: "申请附件", openFiles: true },
          { prop: "totalAmount", label: "金额合计" },
          { prop: "orgNo", label: "商场组织编码" },
          { prop: "orgName", label: "商场名称" },
          { prop: "orgBelongClassifyName", label: "所属线别" },
          { prop: "djsName", label: "点将师姓名" },
          { prop: "djsAccount", label: "点将师工号" },
          {
            prop: "startTime",
            label: "实际点将开始时间",
            render: (h, params) => {
              const djTime = `${moment(params.row.startTime).format(
                "YYYY-MM-DD"
              )}至${moment(params.row.endTime).format("YYYY-MM-DD")}`;
              return h("span", {}, djTime);
            }
          },
          { prop: "instStatus", label: "状态" },
          { prop: "djsPrice", label: "当前处理人" },
          { prop: "djsPrice", label: "当前节点" },
          { prop: "applicantName", label: "申请人姓名" },
          { prop: "applicantNo", label: "申请人工号" },
          { prop: "applicantMobile", label: "申请人电话" },
          { prop: "applicantDept", label: "申请人部门" },
          {
            prop: "procInstId",
            label: "对应点将单号点将单",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.procInstId + "/request");
            }
          },
          {
            prop: "applyTime",
            label: "申请日期",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "instEndTime",
            label: "结束日期",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          }
        ];
      } else {
        tableHeader = [
          {
            prop: "instSubject",
            label: "标题",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.instId + "/request");
            }
          },
          { prop: "businessOnline", label: "所属事业部" },
          { prop: "djTypeName", label: "点将类型" },
          { prop: "orgNo", label: "商场组织编码" },
          { prop: "orgName", label: "商场名称" },
          { prop: "orgBelongClassifyName", label: "所属线别" },
          {
            prop: "settleType",
            label: "结算类型",
            render: (h, params) => {
              const settleTypeMap = {
                DJ_BPM_NORMAL: "正常结算",
                DJ_BPM_ADJUST: "调整结算"
              };
              return h("span", {}, settleTypeMap[params.row.settleType]);
            }
          },
          {
            prop: "status",
            label: "同步状态",
            format: function(value, row) {
              const bpmStatus = [
                "不需要同步",
                "未同步",
                "同步成功",
                "同步失败",
                "待同步",
                "同步中"
              ];
              return bpmStatus[value] || "";
            },
            render: (h, params) => {
              const bpmStatusColor = [
                "#909399",
                "#E6A23C",
                "#67C23A",
                "#F56C6C",
                "#0099FF",
                "#0099FF"
              ];
              const bpmStatus = [
                "不需要同步",
                "未同步",
                "同步成功",
                "同步失败",
                "待同步",
                "同步中"
              ];
              let statusText = bpmStatus[params.row.status] || "";
              let statusColor = bpmStatusColor[params.row.status] || "";
              if (statusColor) {
                statusColor = "color: " + statusColor;
              }
              return h(
                "span",
                {
                  attrs: {
                    style: statusColor
                  }
                },
                statusText
              );
            }
          },
          { prop: "failReason", label: "失败原因" },
          { prop: "djsName", label: "点将师姓名" },
          { prop: "djsAccount", label: "点将师工号" },
          { prop: "serviceItemName", label: "服务牌价名称" },
          { prop: "djsPrice", label: "点将师牌价(元)" },
          {
            prop: "timeOfApplication",
            label: "点将申请时间",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "expectStartTime",
            label: "预计点将开始时间",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "expectEndTime",
            label: "预计点将结束时间",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          { prop: "expectServiceDay", label: "预计合计服务天数(天)" },
          { prop: "expectServiceCost", label: "预计点将费用(元)" },
          {
            prop: "startTime",
            label: "实际点将开始时间",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          {
            prop: "endTime",
            label: "实际点将结束时间",
            formatType: "time",
            formatValue: "YYYY-MM-DD"
          },
          { prop: "totalServiceDays", label: "实际合计服务天数(天)" },
          { prop: "actualCost", label: "实际点将费用(元)" },
          { prop: "marketRewardAmount", label: "商场打赏金额(元)" },
          { prop: "satisfactionCoefficient", label: "满意度系数" },
          { prop: "marketActualAmount", label: "商场实付金额(元)" },
          { prop: "totalAmount", label: "同步BPM费用(元)" },
          { prop: "djsDedutionAmount", label: "点将人员专业扣罚金额(元)" },
          { prop: "instEndTime", label: "点将结束时间", formatType: "time" },
          {
            prop: "syncDt",
            label: "同步BPM时间",
            formatType: "time"
          },
          { prop: "orderNo", label: "对应BPM单号" },
          {
            prop: "adjustCount",
            label: "发起调整单次数",
            render: (h, params) => {
              return h(
                "span",
                {
                  attrs: {
                    style: "color: #F56C6C"
                  }
                },
                params.row.adjustCount
              );
            }
          },
          { prop: "settleInstId", label: "结算单号" },
          {
            prop: "procInstId",
            label: "关联点将单",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.procInstId + "/request");
            }
          },
          {
            prop: "originSettleInstId",
            label: "关联原结算单",
            openUrl: true,
            handleOpenUrl: function(that, row, item) {
              that.$router.push("/inst/" + row.originSettleInstId + "/request");
            }
          }
        ];
      }
      return tableHeader;
    }
  },
  methods: {
    viewBpmBill(processId) {
      window.open(
        `${process.env.VUE_APP_VFDP}?processId=${processId}`,
        "_blank"
      );
    },
    handelDetail(row) {
      this.$emit("handleLoading", true);
      let ajaxUrl = "${portal}/assp/djBpmAdjust/v1/syncBpmAdjust";
      let ajaxMethods = "post";
      let params = {
        instId: row.instId
      };
      if (row.settleType === "DJ_BPM_NORMAL") {
        ajaxUrl =
          "${portal}/assp/djCostBpmInfo/v1/executeCostSync?ids=" + row.instId;
        ajaxMethods = "get";
        params = {};
      }
      this.$http[ajaxMethods](ajaxUrl, params)
        .then(res => {
          if (res.data.status) {
            this.$message.success("操作成功");
            this.$emit("updataList");
          }
        })
        .finally(() => {
          this.$emit("handleLoading", false);
        });
    },
    editAdjustment(row) {
      // http://abc.oppein.com:8080/start/procDefId/instId
      this.$router.push(
        `/start/${row.procDefId}/${row.draftInstId}?name=changeSent`
      );
    },
    openAdjustment(row, type) {
      if (
        (this.flowId && type === "adjust") ||
        (this.accountFlowId && type === "account")
      ) {
        this.toAdjustment(row, type);
      } else {
        let defKey = "djcwjsd";
        if (type === "adjust") {
          defKey = "djcwdzd";
        }
        let queryData = {
          pageBean: {
            page: 1,
            pageSize: 50,
            total: 90
          },
          querys: [
            {
              property: "defKey",
              value: defKey,
              group: "quick",
              relation: "AND",
              operation: "EQUAL"
            },
            {
              property: "isMain",
              value: "Y",
              group: "quick",
              relation: "AND",
              operation: "EQUAL"
            }
          ]
        };
        flow.getFlowId(queryData).then(res => {
          if (res.data && res.data.rows && res.data.rows.length) {
            if (type === "adjust") {
              this.flowId = res.data.rows[0].defId;
            } else {
              this.accountFlowId = res.data.rows[0].defId;
            }
            this.toAdjustment(row, type);
          }
        });
      }
    },
    toAdjustment(row, type) {
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      let queryOb = {
        user,
        djData: row
      };
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      let flowId = this.flowId;
      if (type === "account") {
        flowId = this.accountFlowId;
      }
      this.$router.push({
        path: `/agentStartAccount/${flowId}/0`,
        query: { name: "changeSent", type: type }
      });
    }
  }
};
</script>

<style scoped></style>

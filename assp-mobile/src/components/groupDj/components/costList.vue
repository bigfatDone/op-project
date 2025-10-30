<template>
  <div>
    <CommmonTable
      :tableData="tableData"
      :tableHeadList="tableHeadList"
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
              !['2', '3'].includes(row.status)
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
import CommmonTable from "@/components/groupDj/components/commonTable.vue";
import flow from "@/api/flow";
export default {
  name: "costList",
  components: {
    CommmonTable
  },
  props: {
    tableData: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    tableHeadList() {
      return [
        {
          prop: "instSubject",
          label: "标题",
          width: 200
          // openUrl: true,
          // handleOpenUrl: function(that, row, item) {
          //   that.$router.push("/inst/" + row.instId + "/request");
          // }
        },
        { prop: "businessOnline", label: "所属事业部", width: 100 },
        { prop: "djTypeName", label: "点将类型", width: 100 },
        { prop: "orgNo", label: "商场组织编码", width: 100 },
        { prop: "orgName", label: "商场名称", width: 100 },
        { prop: "orgBelongClassifyName", label: "所属线别", width: 100 },
        {
          prop: "settleType",
          label: "结算类型",
          width: 100,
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
          width: 100,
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
        { prop: "failReason", label: "失败原因", width: 200 },
        { prop: "djsName", label: "点将师姓名", width: 100 },
        { prop: "djsAccount", label: "点将师工号", width: 100 },
        { prop: "serviceItemName", label: "服务牌价名称", width: 100 },
        { prop: "djsPrice", label: "点将师牌价(元)", width: 100 },
        {
          prop: "timeOfApplication",
          label: "点将申请时间",
          width: 100,
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        {
          prop: "expectStartTime",
          label: "预计点将开始时间",
          width: 100,
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        {
          prop: "expectEndTime",
          label: "预计点将结束时间",
          width: 100,
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        { prop: "expectServiceDay", label: "预计合计服务天数(天)", width: 100 },
        { prop: "expectServiceCost", label: "预计点将费用(元)", width: 100 },
        {
          prop: "startTime",
          label: "实际点将开始时间",
          width: 100,
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        {
          prop: "endTime",
          label: "实际点将结束时间",
          width: 100,
          formatType: "time",
          formatValue: "YYYY-MM-DD"
        },
        { prop: "totalServiceDays", label: "实际合计服务天数(天)", width: 100 },
        { prop: "actualCost", label: "实际点将费用(元)", width: 100 },
        { prop: "marketRewardAmount", label: "商场打赏金额(元)", width: 100 },
        { prop: "satisfactionCoefficient", label: "满意度系数", width: 100 },
        { prop: "marketActualAmount", label: "商场实付金额(元)", width: 100 },
        { prop: "totalAmount", label: "同步BPM费用(元)", width: 100 },
        {
          prop: "djsDedutionAmount",
          label: "点将人员专业扣罚金额(元)",
          width: 100
        },
        {
          prop: "instEndTime",
          label: "点将结束时间",
          width: 100,
          formatType: "time"
        },
        {
          prop: "syncDt",
          label: "同步BPM时间",
          width: 100,
          formatType: "time"
        },
        { prop: "orderNo", label: "对应BPM单号", width: 100 },
        {
          prop: "adjustCount",
          label: "发起调整单次数",
          width: 100,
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
        { prop: "settleInstId", label: "结算单号", width: 100 },
        {
          prop: "procInstId",
          label: "关联点将单",
          width: 100
          // openUrl: true,
          // handleOpenUrl: function(that, row, item) {
          //   that.$router.push("/inst/" + row.procInstId + "/request");
          // }
        },
        {
          prop: "originSettleInstId",
          label: "关联原结算单",
          width: 100
          // openUrl: true,
          // handleOpenUrl: function(that, row, item) {
          //   that.$router.push("/inst/" + row.originSettleInstId + "/request");
          // }
        }
      ];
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
      this.$router.push(`/start/${row.procDefId}/${row.draftInstId}`);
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

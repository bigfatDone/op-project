<template>
  <el-dialog
    title="同步BPM"
    :visible.sync="dialogVisible"
    width="65%"
    :before-close="handleClose"
    append-to-body
  >
    <op-table :data="bpmList" :max-height="200">
      <op-column
        v-for="column in tableHeader"
        :key="column.prop"
        :type="column.type"
        :width="column.width"
        :label="column.label"
        :template="column.template"
        :tooltip-template="column.tooltipTemplate"
        :prop="column.prop"
        :show-tooltip="column.showTooltip"
      ></op-column>
      <op-column align="center" width="120" label="操作">
        <template slot-scope="scope">
          <el-button
            v-if="scope.row.bpmStatus == 2 && scope.row.processId"
            type="primary"
            size="small"
            @click="viewBpmBill(scope.row)"
            >查看BPM单据</el-button
          >
          <el-button
            v-if="isLimitNumber(scope.row)"
            type="primary"
            size="small"
            @click="checkBpm(scope.row)"
            :disabled="loading"
            >同步BPM</el-button
          >
        </template>
      </op-column>
    </op-table>
  </el-dialog>
</template>

<script>
import asspFlow from "@/api/flow";
import permission from "@/mixins/permission";
import moment from "moment"; //日期格式化插件

export default {
  name: "BpmListDialog",
  mixins: [permission],
  data() {
    return {
      dialogVisible: false,
      loading: false,
      bpmList: [],
      row: null,
      tableHeader: []
    };
  },
  methods: {
    isLimitNumber(row) {
      return (
        ["1", "3"].includes(row.bpmStatus) &&
        ([
          "通用补贴",
          "通用补贴(集团)",
          "核销样品补贴",
          "核销装修补贴",
          "调整补贴"
        ].includes(row.costTypeName) ||
          (this.row.dyfo_ad_subsidy_assp_ba &&
            this.row.dyfo_ad_subsidy_assp_ba.business_type_code == "13") ||
          Number(row.amountMoney) > 0)
      );
    },
    show(row) {
      this.dialogVisible = true;
      this.row = row;
      this.bpmList = row.dyfo_subsidy_bpm_item || [];
      // 超管权限可以查看bpm请求信息
      const header = [
        {
          type: "index",
          label: "序号"
        },
        {
          prop: "costTypeName",
          label: "费用类型",
          width: 110
        },
        {
          prop: "amountMoney",
          label: "实际补贴金额",
          width: 120
        },
        {
          prop: "bpmStatus",
          label: "同步BPM状态",
          width: 110,
          template: (h, prop) => {
            const status = {
              0: "不需要同步",
              1: "未同步",
              2: "同步成功",
              3: "同步失败"
            };
            return status[prop.row.bpmStatus];
          }
        },
        {
          prop: "bpmOrderNo",
          label: "对应BPM单号"
        },
        {
          prop: "bpmOrderStatus",
          label: "BPM是否支付完成",
          width: 130,
          template: (h, prop) => {
            const status = {
              "-2": "转账错误",
              "-1": "关闭",
              0: "转账单创建",
              1: "转账中",
              2: "转账成功",
              3: "业务处理完成",
              4: "已撤单"
            };
            return prop.row.bpmOrderStatus || prop.row.bpmOrderStatus === 0
              ? status[prop.row.bpmOrderStatus]
              : "";
          }
        },
        {
          prop: "bpmStatus",
          label: "支付时间",
          width: 140,
          template: (h, prop) => {
            let time = "";
            if (prop.row.bpmOrderCreateInfo) {
              let bpmOrderCreateInfo = JSON.parse(prop.row.bpmOrderCreateInfo);
              let successDt = bpmOrderCreateInfo.successDt;
              if (successDt) {
                time = moment(successDt).format("YYYY-MM-DD hh:mm:ss");
              }
            }
            return time;
          }
        }
      ];
      if (this.hasPermission("show_bpm_message")) {
        header.push({
          prop: "bpmOrderCreateResp",
          label: "历史错误提示",
          showTooltip: true
        });
      }
      this.tableHeader = header;
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("onUpdate");
    },
    viewBpmBill(row) {
      window.open(
        `${process.env.VUE_APP_VFDP}?processId=${row.processId}`,
        "_blank"
      );
    },
    checkBpm(item) {
      const _this = this;
      let date = new Date(this.row.dyfo_ad_subsidy_assp_ba.applicant_time);
      let year = date.getFullYear();
      // 跨年申报
      if (year - this.row.dyfo_ad_subsidy_assp_ba.business_year > 0) {
        this.$confirm(
          `当前时间大于制度所属年份，属跨年度补贴，当前单据“是否当年承担”=${
            item.specialBear == "1" ? "是" : "否"
          }；请根据事业部当年预提明细，检查“是否当年承担”值的正确性！`,
          "提示",
          {
            confirmButtonText: "正确，同步",
            cancelButtonText: "取消",
            type: "warning"
          }
        )
          .then(() => {
            _this.syncBpm(item);
          })
          .catch(() => {});
      } else {
        this.syncBpm(item);
      }
    },
    syncBpm(item) {
      const loading = this.$loading();
      this.loading = true;
      asspFlow
        .updateBpm({
          instId: this.row.id,
          subsidyType: item.costType
        })
        .then(() => {
          this.$message.success("同步成功");
          setTimeout(() => {
            // FIXME: 因为后端说同步es要好几秒，我也不知道为什么要这么久，为了防止多次同步，只能前端在请求成功直接修改状态
            item.bpmStatus = "2";
          }, 2000);
        })
        .catch(error => {
          this.$message.error({
            showClose: true,
            message: "同步失败，" + error.message
          });
        })
        .finally(() => {
          this.loading = false;
          loading.close();
        });
    }
  }
};
</script>

<style scoped></style>

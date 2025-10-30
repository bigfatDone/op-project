<template>
  <div class="acticity-list">
    <el-header height="40px;">
      <b>所属报表：</b>{{ reportName }}
      <el-button
        type="primary"
        size="mini"
        @click="onCheckout(true)"
        style="margin-left:15px;"
        >切换</el-button
      >
    </el-header>
    <DjsStatusList
      v-if="curReport == 'storeStatusList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <StoreStatusList
      v-if="curReport == 'djsStatusList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <ZdyxMouthlyList
      v-if="curReport == 'zdyxMouthlyList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <ZZDJincomeReport
      v-if="curReport == 'ZZIncomeReport'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <ZZDJreport
      v-if="curReport == 'ZZReport'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <CgXmzdjCostList
      v-if="curReport == 'cgXmzdjCostList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <CgXmzdjProjectRewardList
      v-if="curReport == 'cgXmzdjProjectRewardList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <CgXmzdjProjectCostList
      v-if="curReport == 'cgXmzdjProjectCostList'"
      :businessLineId="curBusinessLineId"
      :djType="curDjType"
    />
    <el-dialog
      title="请选择点将流程"
      :visible.sync="dialogVisible"
      width="33%"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :before-close="handleClose"
      :show-close="false"
    >
      <el-form ref="form" class="reportTypeForm">
        <el-form-item label="所属事业部" label-suffix=":">
          <el-radio-group
            v-model="businessLineId"
            @change="clickClassify"
            size="small"
          >
            <el-radio-button
              v-for="(b, bIndex) in marketClassify"
              :key="bIndex"
              :label="b.businessLineId"
              >{{ b.businessLine }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="点将类型" label-suffix=":">
          <el-radio-group v-model="djType" size="small" @change="clickDjType">
            <el-radio-button
              v-for="(d, dIndex) in djTypeSelect"
              :key="dIndex"
              :label="d.djType"
              >{{ d.djTypeName }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属报表" label-suffix=":">
          <el-radio-group v-model="report" size="small">
            <el-radio-button
              v-for="(r, rIndex) in reportTypeList"
              :key="rIndex"
              :label="r.value"
              >{{ r.name }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!report" @click="onConfirmQuery"
          >确定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
import DjsStatusList from "./DjsStatusList.vue";
import StoreStatusList from "./StoreStatusList.vue";
import ZdyxMouthlyList from "./zdyxMouthlyList.vue";
import ZZDJincomeReport from "./ZZDJincomeReport.vue";
import ZZDJreport from "./ZZDJreport.vue";
import CgXmzdjCostList from "./cgXmzdjCostList.vue";
import CgXmzdjProjectRewardList from "./cgXmzdjProjectRewardList.vue";
import CgXmzdjProjectCostList from "./cgXmzdjProjectCostList.vue";
export default {
  name: "report",
  components: {
    DjsStatusList,
    StoreStatusList,
    ZdyxMouthlyList,
    CgXmzdjCostList,
    CgXmzdjProjectRewardList,
    CgXmzdjProjectCostList,
    ZZDJincomeReport,
    ZZDJreport
  },
  filters: {},
  computed: {
    reportTypeList() {
      return this.reportList[this.businessLineId + "-" + this.djType] || [];
    }
  },
  data() {
    const OPZZAO = [
      {
        value: "ZZReport",
        name: "点将盈亏表"
      },
      {
        value: "ZZIncomeReport",
        name: "点将收益表"
      }
    ];
    const OPDJS = [
      {
        value: "djsStatusList",
        name: "点将师状态报表"
      },
      {
        value: "storeStatusList",
        name: "商场状态报表"
      }
    ];
    return {
      dialogVisible: true,
      businessLineId: "",
      curBusinessLineId: "",
      djType: "",
      curDjType: "",
      report: "",
      curReport: "",
      marketClassify: [],
      djsList: [],
      djTypeSelect: [],
      reportName: "",
      reportList: {
        "OP-CG0-ZDYXDJ": [
          {
            value: "zdyxMouthlyList",
            name: "主动营销月度报表"
          }
        ],
        "OP-CG0-XMZDJ": [
          {
            value: "cgXmzdjCostList",
            name: "点将师费用表"
          },
          {
            value: "cgXmzdjProjectRewardList",
            name: "项目奖励表"
          },
          {
            value: "cgXmzdjProjectCostList",
            name: "项目费用表"
          }
        ],
        "OP-DJG1-ZDYXDJ": OPDJS,
        "OP-DJG1-PXDJ": OPDJS,
        "OP-ZZAO-KCDJ": OPZZAO,
        "OP-ZZAO-XMDJ": OPZZAO
      }
    };
  },
  methods: {
    onCheckout(isShow) {
      const reportData = JSON.parse(sessionStorage.getItem("reportData"));
      this.businessLineId = reportData && reportData.businessLineId;
      if (this.businessLineId) this.clickClassify(this.businessLineId);
      this.djType = reportData && reportData.djType;
      this.report = reportData && reportData.report;
      if (this.report && !isShow) this.onConfirmQuery();
      else this.dialogVisible = true;
    },
    onConfirmQuery() {
      if (!this.report) {
        this.$message.warning("请选择所属报表");
        return;
      }
      this.setReportName();
      this.dialogVisible = false;
      const report = this.report;
      const businessLineId = this.businessLineId;
      const djType = this.djType;
      sessionStorage.setItem(
        "reportData",
        JSON.stringify({ report, businessLineId, djType })
      );
    },
    handleClose() {
      this.dialogVisible = false;
    },
    clickClassify(businessLineId) {
      this.djType = "";
      this.report = "";
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          return;
        }
      }
      this.djTypeSelect = [];
    },
    clickDjType() {
      this.report = "";
    },
    setReportName() {
      const classify = this.marketClassify.find(item => {
        return item.businessLineId === this.businessLineId;
      });
      const businessLineName = classify && classify.businessLine;
      const djTypeName = this.djsList[this.djType];
      const reportItem = this.reportTypeList.find(re => {
        return re.value === this.report;
      });
      const reportItemName = reportItem && reportItem.name;
      this.curReport = this.report;
      this.curBusinessLineId = this.businessLineId;
      this.curDjType = this.djType;
      this.reportName = `${businessLineName}-${djTypeName}-${reportItemName}`;
    }
  },
  created() {
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [0, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
          this.djsList = resp;
          this.onCheckout();
        });
      });
  }
};
</script>
<style lang="scss" scoped>
.reportTypeForm ::v-deep {
  .el-radio-button__inner {
    border-left: 1px solid #dcdfe6;
    margin-left: -1px;
  }
  .el-radio-button__orig-radio:checked + .el-radio-button__inner {
    border-color: var(--primary-color);
  }
}
</style>

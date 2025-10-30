<template>
  <div class="subsidy-dashboard">
    <!-- <p>此页面数据T+1更新，即今天更新的数据，明天此页面统计才会纳入进来。</p> -->
    <el-row :gutter="10">
      <div class="title">
        总体情况
      </div>
      <div class="preview-container">
        <div class="card" v-for="(item, index) of reportPreview" :key="index">
          <div class="header">
            <div>
              {{ item.desc }}
              <Tooltips
                v-if="item.tooltips && item.tooltips.all"
                :content="item.tooltips.all"
              ></Tooltips>
            </div>
            <div>{{ item.value }}</div>
          </div>
          <div class="details">
            <div v-for="(d, i) of item.detailList" :key="d.desc">
              <span
                >{{ d.desc }}
                <Tooltips
                  v-if="item.tooltips && item.tooltips.details"
                  :content="item.tooltips.details[i]"
                ></Tooltips>
              </span>
              <span>{{ d.value }}</span>
            </div>
          </div>
        </div>
        <div class="card">
          <div class="header">
            <div>
              累计补贴金额
              <Tooltips content="所有补贴已发放和即将发放的总额"></Tooltips>
            </div>
            <div>
              {{ allAmount.totalAmount
              }}<span style="font-size: 12px; padding-left: 4px; color:#666"
                >万元</span
              >
            </div>
          </div>
          <div class="details">
            <div>
              <span
                >已发放
                <Tooltips content="已完成结算的金额"></Tooltips>
              </span>
              <span>{{ allAmount.issuedAmount }}</span>
            </div>
            <div>
              <span
                >在途
                <Tooltips content="审批中，即将结算的金额"></Tooltips>
              </span>
              <span>{{ allAmount.inTransitAmount }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-row>
    <el-row :gutter="10" class="search-area" v-loading="loading">
      <el-col :span="4">
        <el-select
          style="width: 100%;"
          v-model="reportParams.code"
          placeholder="请选择补贴类型"
          @change="search"
        >
          <el-option
            v-for="item in flowCategory"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width: 100%;"
          v-model="reportParams.year"
          clearable
          placeholder="请选择制度年份"
          @change="search"
        >
          <el-option
            v-for="item in years"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-col :span="4">
        <el-select
          style="width: 100%;"
          v-model="applyDt"
          placeholder="请选择补贴申报年份"
          clearable
          @change="search"
        >
          <el-option
            v-for="item in applyYears"
            :key="item.value"
            :label="item.label"
            :value="item.times"
          >
          </el-option>
        </el-select>
      </el-col>
      <el-button icon="el-icon-refresh" @click="search()"></el-button>
    </el-row>
    <el-row :gutter="10" style="margin-bottom: 8px;">
      <div class="title">单据情况统计</div>
      <template v-for="(data, index) of tableDatas">
        <div :key="tableKey + index">
          <div>{{ tableTitle[index] }}</div>
          <op-table
            :data="data"
            :max-height="500"
            :loading="loading"
            style="margin: 8px 0 ;"
          >
            <template v-for="column in tableHeaders[index]">
              <op-column
                v-if="showBudget(column)"
                :key="column.prop"
                :type="column.type"
                :width="column.width"
                :label="column.label"
                :template="column.template"
                :tooltip-template="column.tooltipTemplate"
                :header-tooltip="column.headerTooltip"
                :prop="column.prop"
                :fixed="column.fixed"
                :show-tooltip="column.showTooltip"
              >
              </op-column>
            </template>
          </op-table>
        </div>
      </template>
    </el-row>
    <el-row :gutter="10">
      <chart-container :chartDoms="chartDoms"></chart-container>
    </el-row>
  </div>
</template>
<script>
import { computed, defineComponent, onMounted, ref } from "vue-demi";
import dashboard from "@/api/dashboard";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";

import ChartContainer from "@/views/dashboard/components/ChartContainer";
import Tooltips from "@/components/common/Tooltips";

import { useAmount } from "../../composables/useAmountReport.js";
import { useBaseCount } from "../../composables/useGuangGaoPreview.js";
import { useZXYPCount } from "../../composables/useZXYPpreview";

export default defineComponent({
  name: "subsidyHome",
  components: {
    ChartContainer,
    Tooltips
  },
  setup() {
    const { getProjectList, getAllAmount } = useAmount();
    /**
     * 数据预览模块
     */
    const reportPreview = ref([]);
    dashboard.subsidyReportPreview().then(res => {
      const tooltips = [
        {
          all: "在系统发起过的单量，包括办结、终止、审批中、驳回的单量。",
          details: ["单据状态=办结 的单量", "单据状态=审批中/驳回 的单量"]
        },
        {
          all: "系统中产生的任务数，包括已处理和已到达待处理的任务数。",
          details: [
            "单据状态=办结且处理过的任务数",
            "单据状态=审批中/驳回的已处理/已到达待处理的任务数"
          ]
        },
        {
          all: "",
          details: [
            " 补贴金额超过系统配置的警戒线，统计其突破警戒线的次数",
            "因业务配置不全，配置不及时导致在流程审批过程中出现的异常数",
            "因业务数据错漏导致BPM结算过程中出现的异常数"
          ]
        }
      ];
      reportPreview.value = res.map((item, index) => {
        item.tooltips = tooltips[index];
        return item;
      });
    });

    const allAmount = ref({
      inTransitAmount: 0,
      issuedAmount: 0,
      totalAmount: 0
    });

    // 当applyDt有值时，隐藏budgetAmount和residueAmount
    function showBudget(row) {
      if (row.prop === "budgetAmount" || row.prop === "residueAmount") {
        return applyDt.value.length === 0;
      }
      return true;
    }

    /**
     * 单据情况统计模块
     */
    const loading = ref(false);
    const reportParams = ref({
      code: "4",
      year: new Date().getFullYear() + "",
      applyStartDt: "",
      applyEndDt: ""
    });
    const applyDt = ref([]);

    const flowCategory = ref([]);
    flowCategory.value = SUBSIDY_TYPE_LIST.filter(x =>
      ["4", "9", "10", "11", "12"].some(i => x.value == i)
    );

    // TODO: 这里要集中管理年份的选择，跟补贴项目逻辑一致
    // 关系维护拥有的年份，再加一年，比如关系维护有2022，2023，选项就是2022、2023、2024
    const currentYear = new Date().getFullYear();
    const years = [
      {
        label: currentYear - 3 + "",
        value: currentYear - 3 + ""
      },
      {
        label: currentYear - 2 + "",
        value: currentYear - 2 + ""
      },
      {
        label: currentYear - 1 + "",
        value: currentYear - 1 + ""
      },
      {
        label: "今年",
        value: currentYear + ""
      }
    ];
    const applyYears = [
      {
        label: currentYear - 3 + "",
        value: currentYear - 3 + "",
        times: [
          new Date(currentYear - 3, 0, 1).getTime(),
          new Date(currentYear - 2, 0, 1).getTime() - 1
        ]
      },
      {
        label: currentYear - 2 + "",
        value: currentYear - 2 + "",
        times: [
          new Date(currentYear - 2, 0, 1).getTime(),
          new Date(currentYear - 1, 0, 1).getTime() - 1
        ]
      },
      {
        label: currentYear - 1 + "",
        value: currentYear - 1 + "",
        times: [
          new Date(currentYear - 1, 0, 1).getTime(),
          new Date(currentYear, 0, 1).getTime() - 1
        ]
      },
      {
        label: "今年",
        value: currentYear + "",
        times: [
          new Date(currentYear, 0, 1).getTime(),
          new Date(currentYear + 1, 0, 1).getTime() - 1
        ]
      }
    ];
    const tableKey = computed(() => {
      return reportParams.value.code + reportParams.value.year;
    });
    const tableDatas = ref([]);
    const tableHeaders = ref([]);
    const tableTitle = ref(["", "预发", "核销"]);
    const chartDoms = ref([]);
    // 广告补贴、卖场补贴, 通用补贴（集团）,通用补贴（经销商）
    const {
      chartDoms: subsidyBaseCharts,
      handleSearch: getSubsidyBaseData,
      disposeChartInst: disposeBaseChart
    } = useBaseCount(reportParams, applyYears);

    // 装修样品补贴
    const {
      chartDoms: zxypChart,
      handleSearch: zxypData,
      disposeChartInst: disposeZXYPchart
    } = useZXYPCount(reportParams, applyYears);
    //搜索逻辑
    async function search() {
      if (!reportParams.value.year && applyDt.value.length === 0) {
        return;
      }
      if (applyDt.value.length !== 0) {
        reportParams.value.applyStartDt = applyDt.value[0];
        reportParams.value.applyEndDt = applyDt.value[1];
      }
      loading.value = true;
      disposeZXYPchart();
      disposeBaseChart();
      try {
        if (["4", "10", "11", "12"].some(x => reportParams.value.code == x)) {
          chartDoms.value = subsidyBaseCharts.value;
          const { datas, headers, titles } = await getSubsidyBaseData();
          tableDatas.value = datas;
          tableHeaders.value = headers;
          tableTitle.value = titles;
        } else if (reportParams.value.code == "9") {
          chartDoms.value = zxypChart.value;
          const { datas, headers, titles } = await zxypData();
          tableDatas.value = datas;
          tableHeaders.value = headers;
          tableTitle.value = titles;
        }
        loading.value = false;
      } catch (error) {
        loading.value = false;
      }
    }

    onMounted(async () => {
      await getProjectList();
      getAllAmount().then(val => {
        allAmount.value.inTransitAmount = (val.inTransitAmount / 10000).toFixed(
          0
        );
        allAmount.value.issuedAmount = (val.issuedAmount / 10000).toFixed(0);
        allAmount.value.totalAmount =
          Number(allAmount.value.inTransitAmount) +
          Number(allAmount.value.issuedAmount);
      });
      await search();
    });

    return {
      loading,
      reportPreview,
      allAmount,
      showBudget,

      flowCategory,
      years,
      applyYears,
      applyDt,
      reportParams,
      tableHeaders,
      tableDatas,
      tableTitle,
      tableKey,
      search,

      chartDoms
    };
  }
});
</script>
<style lang="scss" scoped>
.title {
  font-size: 14px;
  font-weight: 700;
  border-left: 3px solid var(--primary-color);
  padding-left: 8px;
}
.subsidy-dashboard {
  .preview-container {
    display: flex;
    margin: 8px 0;
    .card {
      box-shadow: 1px 1px 6px 1px #ccc;
      margin-right: 3em;
      .header {
        min-width: 200px;
        padding: 10px 1em 0 1em;
        div:first-child {
          color: #888;
          padding-bottom: 8px;
          font-size: 12px;
        }
        div:nth-child(2) {
          text-align: center;
          font-size: 18px;
          font-weight: 700;
        }
      }
      .details {
        display: flex;
        justify-content: space-around;
        padding: 10px 1em;
        font-size: 12px;
        display: flex;
        span {
          padding: 0 4px;
        }
        span:first-child {
          color: #888;
        }
        span:nth-child(2) {
          font-weight: 700;
        }
      }
    }
  }
  .search-area {
    margin-bottom: 8px;
    padding-top: 8px;
    border-top: 1px solid #efefef;
  }

  .chart-container {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    grid-gap: 1rem;
    gap: 1rem;
    .chart-card {
      box-shadow: 1px 1px 6px 1px #ccc;
      padding: 1em;
      .content {
        width: 100%;
        height: 360px;
      }
    }
  }
}
</style>

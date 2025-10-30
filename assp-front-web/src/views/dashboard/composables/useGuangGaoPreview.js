import { ref } from "vue-demi";
import dashboard from "@/api/dashboard";
import {
  BASE_BAR_DOM,
  END_TIME_AVERAGE_BAR,
  END_TIME_AVERAGE_LINE,
  ONCE_CLEAR_RATE_BAR,
  AMOUNT_PIE
} from "./chartEl.js";
import headerTooltips from "./headerTooltip.js";
import {
  useTableData,
  handleClassifyName
} from "./useSubsidyPreviewTableData.js";
import { useCharts } from "./useCharts.js";
import * as echarts from "echarts";

/**
 * 基础统计模块,目前通用于广告补贴、卖场补贴、通用补贴
 * @param {*} previewParams
 * @param {*} years
 * @returns
 */
export function useBaseCount(previewParams, years) {
  const { handleTableData } = useTableData(previewParams);
  const {
    setCountBarData,
    setTimeBarData,
    setTimeLineDataWithYear,
    setOnceClearBarData,
    setAmountPieData
  } = useCharts();

  const tableDatas = ref([]);
  const tableHeaders = ref([]);
  const tableTitle = ref([""]);

  /**
   * 单据情况统计模块
   */
  tableHeaders.value[0] = [
    {
      prop: "departmentName",
      label: "事业部",
      width: 150,
      template: (h, props) => {
        return handleClassifyName(props.row.departmentName);
      }
    },
    {
      prop: "requestCount",
      label: "申请单量",
      width: 100,
      template: (h, props) => {
        return props.row.requestCount || "0";
      },
      headerTooltip: headerTooltips.requestCount
    },
    {
      prop: "runningCount",
      label: "在途单量",
      width: 100,
      template: (h, props) => {
        return props.row.runningCount || "0";
      },
      headerTooltip: headerTooltips.runningCount
    },
    {
      prop: "doneCount",
      label: "完结单量",
      width: 100,
      template: (h, props) => {
        return props.row.doneCount || "0";
      },
      headerTooltip: headerTooltips.doneCount
    },
    {
      prop: "stopCount",
      label: "终止单量",
      width: 100,
      template: (h, props) => {
        return props.row.stopCount || "0";
      },
      headerTooltip: headerTooltips.stopCount
    },
    {
      prop: "onePassCount",
      label: "一次性通过单量",
      width: 120,
      template: (h, props) => {
        return props.row.onePassCount || "0";
      },
      headerTooltip: headerTooltips.onePassCount
    },
    {
      prop: "onePassPercent",
      label: "一次性通过率",
      width: 120,
      template: (h, props) => {
        return (props.row.onePassPercent || "0") + "%";
      },
      headerTooltip: headerTooltips.onePassPercent
    },
    {
      prop: "avgTakesTime",
      label: "已完结平均耗时（系统）",
      width: 120,
      template: (h, props) => {
        return props.row.avgTakesTime || "0";
      },
      headerTooltip: headerTooltips.avgTakesTime
    },
    {
      prop: "avgTakesWorkTime",
      label: "已完结平均耗时（工作日）",
      width: 120,
      template: (h, props) => {
        return props.row.avgTakesWorkTime || "0";
      },
      headerTooltip: headerTooltips.avgTakesWorkTime
    },
    {
      prop: "onTimePercent",
      label: "流程准时率",
      width: 100,
      template: (h, props) => {
        if (Number(props.row.onTimePercent) < 80) {
          return h(
            "span",
            {
              style: {
                color: "red"
              }
            },
            props.row.onTimePercent + "%"
          );
        } else {
          return (props.row.onTimePercent || "0") + "%";
        }
      },
      headerTooltip: headerTooltips.onTimePercent
    },
    {
      prop: "avgPerProcessPersonCount",
      label: "已完结单均处理人数",
      width: 110,
      template: (h, props) => {
        return props.row.avgPerProcessPersonCount || "0";
      },
      headerTooltip: headerTooltips.avgPerProcessPersonCount
    },
    {
      prop: "issuedAmount",
      label: "累计已发放（万元）",
      width: 100,
      headerTooltip: headerTooltips.issuedAmount
    },
    {
      prop: "adjustIssuedAmount",
      label: "调整单已发放（万元）",
      width: 100,
      headerTooltip: headerTooltips.adjustIssuedAmount
    },
    {
      prop: "budgetAmount",
      label: "补贴预算总额（万元）",
      width: 110,
      hidden: true,
      headerTooltip: headerTooltips.budgetAmount
    },
    {
      prop: "residueAmount",
      label: "剩余额度（万元）",
      width: 90,
      headerTooltip: headerTooltips.residueAmount
    }
  ];

  const getTableData = async () => {
    const res = await dashboard.subsidyReportTableData(previewParams.value);
    const data = await handleTableData(res);
    tableDatas.value[0] = data;
  };

  /**
   * 图形模块
   * 单量统计模块
   */
  const chartDoms = ref([
    {
      title: "单量统计",
      el: BASE_BAR_DOM,
      tooltips: "各事业部发起单量和完结单量柱状图。数据也可见上表。",
      span: 2
    },
    {
      title: "一次性通过率",
      el: ONCE_CLEAR_RATE_BAR,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "累计已发放",
      el: AMOUNT_PIE,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "已完结平均耗时（工作日）",
      el: END_TIME_AVERAGE_BAR,
      tooltips: "数据也可见上表",
      span: 3
    },
    {
      title: "已完结平均耗时（工作日）趋势图",
      el: END_TIME_AVERAGE_LINE,
      tooltips: "办结的单据，统计其平均耗时，按工作日 8.30-17.30 每天7.5h核销",
      span: 3
    }
  ]);
  const baseBarInst = ref(null);
  const endTimeAverageBarInst = ref(null);
  const endTimeAverageLineInst = ref(null);
  const onceClearRateBarInst = ref(null);
  const amountPieInst = ref(null);
  function initChartInst() {
    if (!baseBarInst.value) {
      baseBarInst.value = echarts.init(document.getElementById(BASE_BAR_DOM));
    }
    if (!endTimeAverageBarInst.value) {
      endTimeAverageBarInst.value = echarts.init(
        document.getElementById(END_TIME_AVERAGE_BAR)
      );
    }
    if (!endTimeAverageLineInst.value) {
      endTimeAverageLineInst.value = echarts.init(
        document.getElementById(END_TIME_AVERAGE_LINE)
      );
    }
    if (!onceClearRateBarInst.value) {
      onceClearRateBarInst.value = echarts.init(
        document.getElementById(ONCE_CLEAR_RATE_BAR)
      );
    }
    if (!amountPieInst.value) {
      amountPieInst.value = echarts.init(document.getElementById(AMOUNT_PIE));
    }
  }
  function disposeChartInst() {
    const instList = [
      baseBarInst,
      endTimeAverageBarInst,
      endTimeAverageLineInst,
      onceClearRateBarInst,
      amountPieInst
    ];
    instList.forEach(item => {
      if (item.value) {
        item.value.dispose();
        item.value = null;
      }
    });
  }

  async function getChartsData() {
    initChartInst();
    const lineParams = years.map(year => {
      return {
        procStartYear: year.value,
        code: previewParams.value.code,
        year: previewParams.value.year
      };
    });
    const PromissList = [
      dashboard.subsidyReportCharts({
        ...previewParams.value
      }),
      dashboard.subsidyTimeBar({
        ...previewParams.value
      }),
      dashboard.subsidyTimelines(lineParams)
    ];
    const resList = await Promise.all(PromissList);
    setCountBarData(baseBarInst, resList[0]);
    setAmountPieData(amountPieInst, tableDatas.value[0]);
    setTimeBarData(endTimeAverageBarInst, resList[1]);
    setTimeLineDataWithYear(endTimeAverageLineInst, resList[2], previewParams);
    setOnceClearBarData(onceClearRateBarInst, tableDatas.value[0]);
  }

  async function handleSearch() {
    await getTableData();
    await getChartsData();
    return {
      datas: tableDatas.value,
      headers: tableHeaders.value,
      titles: tableTitle.value
    };
  }

  return {
    chartDoms,
    disposeChartInst,

    handleSearch
  };
}

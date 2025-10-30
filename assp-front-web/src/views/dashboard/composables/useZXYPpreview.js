import { ref } from "vue-demi";
import dashboard from "@/api/dashboard";
import {
  YF_ORDER_COUNT_BAR,
  YF_AMOUNT_PIE,
  YF_ONCE_CLEAR_RATE_BAR,
  YF_END_TIME_AVERAGE_BAR,
  YF_END_TIME_AVERAGE_LINE,
  HX_ORDER_COUNT_BAR,
  HX_AMOUNT_PIE,
  HX_ONCE_CLEAR_RATE_BAR,
  HX_END_TIME_AVERAGE_BAR,
  HX_END_TIME_AVERAGE_LINE
} from "./chartEl.js";
import headerTooltip from "./headerTooltip.js";
import { useCharts } from "./useCharts.js";

import {
  useTableData,
  handleClassifyName
} from "./useSubsidyPreviewTableData.js";
import { useAmount } from "./useAmountReport.js";
import * as echarts from "echarts";
import { set } from "lodash";

/**
 * 装修样品单量统计模块
 * @param {*} previewParams
 * @param {*} years
 * @returns
 */
export function useZXYPCount(previewParams, years) {
  const { handleTableData } = useTableData(previewParams);
  const { amountPermission } = useAmount();
  const {
    setCountBarData,
    setTimeBarData,
    setTimeLineDataWithYear,
    setAmountPieData,
    setOnceClearBarData
  } = useCharts();

  const tableDatas = ref([]);
  const tableHeaders = ref([]);
  const tableTitle = ref(["", "预发", "核销"]);

  /**
   * 单据情况统计模块
   */
  tableHeaders.value[0] = [
    {
      prop: "departmentName",
      label: "事业部",
      width: 200,
      template: (h, props) => {
        return handleClassifyName(props.row.departmentName);
      }
    },
    {
      prop: "issuedAmount",
      label: "累计已发放（万元）",
      width: 100,
      headerTooltip: headerTooltip.issuedAmount
    },
    {
      prop: "budgetAmount",
      label: "补贴预算总额（万元）",
      width: 110,
      headerTooltip: headerTooltip.budgetAmount
    },
    {
      prop: "adjustIssuedAmount",
      label: "调整单已发放（万元）",
      width: 100,
      headerTooltip: headerTooltip.adjustIssuedAmount
    },
    {
      prop: "residueAmount",
      label: "剩余额度（万元）",
      width: 90,
      headerTooltip: headerTooltip.residueAmount
    }
  ];
  const baseHeader = [
    {
      prop: "departmentName",
      label: "事业部",
      width: 200
    },
    {
      prop: "requestCount",
      label: "申请单量",
      width: 100,
      template: (h, props) => {
        return props.row.requestCount || "0";
      },
      headerTooltip: headerTooltip.requestCount
    },
    {
      prop: "runningCount",
      label: "在途单量",
      width: 100,
      template: (h, props) => {
        return props.row.runningCount || "0";
      },
      headerTooltip: headerTooltip.runningCount
    },
    {
      prop: "doneCount",
      label: "完结单量",
      width: 100,
      template: (h, props) => {
        return props.row.doneCount || "0";
      },
      headerTooltip: headerTooltip.doneCount
    },
    {
      prop: "stopCount",
      label: "终止单量",
      width: 100,
      template: (h, props) => {
        return props.row.stopCount || "0";
      },
      headerTooltip: headerTooltip.stopCount
    },
    {
      prop: "onePassCount",
      label: "一次性通过单量",
      width: 120,
      template: (h, props) => {
        return props.row.onePassCount || "0";
      },
      headerTooltip: headerTooltip.onePassCount
    },
    {
      prop: "onePassPercent",
      label: "一次性通过率",
      width: 120,
      template: (h, props) => {
        return (props.row.onePassPercent || "0") + "%";
      },
      headerTooltip: headerTooltip.onePassPercent
    },
    {
      prop: "avgTakesTime",
      label: "已完结平均耗时（系统）",
      width: 120,
      template: (h, props) => {
        return props.row.avgTakesTime || "0";
      },
      headerTooltip: headerTooltip.avgTakesTime
    },
    {
      prop: "avgTakesWorkTime",
      label: "已完结平均耗时（工作日）",
      width: 120,
      template: (h, props) => {
        return props.row.avgTakesWorkTime || "0";
      },
      headerTooltip: headerTooltip.avgTakesWorkTime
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
      headerTooltip: headerTooltip.onTimePercent
    },
    {
      prop: "avgPerProcessPersonCount",
      label: "已完结单均处理人数",
      width: 110,
      template: (h, props) => {
        return props.row.avgPerProcessPersonCount || "0";
      },
      headerTooltip: headerTooltip.avgPerProcessPersonCount
    }
  ];

  tableHeaders.value[1] = [
    ...baseHeader,
    {
      prop: "issuedAmount",
      label: "装修已发放金额（万元）",
      width: 100,
      template: (h, props) => {
        let sum = 0;
        if (!props.row.departmentCode) {
          sum = tableDatas.value[1].reduce((acc, cur) => {
            if (cur.amounts && cur.amounts[3]) {
              return acc + Number(cur.amounts[3].issuedAmount);
            } else {
              return acc;
            }
          }, 0);
        }
        const amounts = props.row.amounts;
        if (amounts && amounts[3]) {
          sum = amounts[3].issuedAmount;
        }
        return amountPermission(props.row.departmentCode, sum);
      }
    },
    {
      prop: "budgetAmount",
      label: "样品已发放金额（万元）",
      width: 110,
      template: (h, props) => {
        let sum = 0;
        if (!props.row.departmentCode) {
          sum = tableDatas.value[1].reduce((acc, cur) => {
            if (cur.amounts && cur.amounts[1]) {
              return acc + Number(cur.amounts[1].issuedAmount);
            } else {
              return acc;
            }
          }, 0);
        }
        const amounts = props.row.amounts;
        if (amounts && amounts[1]) {
          sum = amounts[1].issuedAmount;
        }
        return amountPermission(props.row.departmentCode, sum);
      }
    }
  ];
  tableHeaders.value[2] = [
    ...baseHeader,
    {
      prop: "issuedAmount",
      label: "装修已发放金额（万元）",
      width: 100,
      template: (h, props) => {
        let sum = 0;
        if (!props.row.departmentCode) {
          sum = tableDatas.value[2].reduce((acc, cur) => {
            if (cur.amounts && cur.amounts[4]) {
              return acc + Number(cur.amounts[4].issuedAmount);
            } else {
              return acc;
            }
          }, 0);
        }
        const amounts = props.row.amounts;
        if (amounts && amounts[4]) {
          sum = amounts[4].issuedAmount;
        }
        return amountPermission(props.row.departmentCode, sum);
      }
    },
    {
      prop: "budgetAmount",
      label: "样品已发放金额（万元）",
      width: 110,
      template: (h, props) => {
        let sum = 0;
        if (!props.row.departmentCode) {
          sum = tableDatas.value[2].reduce((acc, cur) => {
            if (cur.amounts && cur.amounts[2]) {
              return acc + Number(cur.amounts[2].issuedAmount);
            } else {
              return acc;
            }
          }, 0);
        }
        const amounts = props.row.amounts;
        if (amounts && amounts[2]) {
          sum = amounts[2].issuedAmount;
        }
        return amountPermission(props.row.departmentCode, sum);
      }
    }
  ];

  const getTableData = async () => {
    const allRes = await dashboard.subsidyReportTableData({
      ...previewParams.value
    });
    const yfRes = await dashboard.subsidyReportTableData({
      customType: "YF",
      ...previewParams.value
    });

    const hxRes = await dashboard.subsidyReportTableData({
      customType: "HX",
      ...previewParams.value
    });
    const allData = await handleTableData(allRes);
    const yfData = await handleTableData(yfRes);
    const hxData = await handleTableData(hxRes);

    tableDatas.value = [allData, yfData, hxData];
  };

  /**
   * 图形模块
   * 单量统计模块
   */
  const chartDoms = ref([
    {
      title: "预发单量统计",
      el: YF_ORDER_COUNT_BAR,
      tooltips: "各事业部发起单量和完结单量柱状图。数据也可见上表。",
      span: 2
    },
    {
      title: "预发一次性通过率",
      el: YF_ONCE_CLEAR_RATE_BAR,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "预发累计已发放",
      el: YF_AMOUNT_PIE,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "预发已完结平均耗时（工作日）",
      el: YF_END_TIME_AVERAGE_BAR,
      tooltips: "数据也可见上表",
      span: 3
    },
    {
      title: "预发已完结平均耗时（工作日）趋势图",
      el: YF_END_TIME_AVERAGE_LINE,
      tooltips: "办结的单据，统计其平均耗时，按工作日 8.30-17.30 每天7.5h核销",
      span: 3
    },
    {
      title: "核销单量统计",
      el: HX_ORDER_COUNT_BAR,
      tooltips: "各事业部发起单量和完结单量柱状图。数据也可见上表。",
      span: 2
    },
    {
      title: "核销一次性通过率",
      el: HX_ONCE_CLEAR_RATE_BAR,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "核销累计已发放",
      el: HX_AMOUNT_PIE,
      tooltips: "数据也可见上表",
      span: 2
    },
    {
      title: "核销已完结平均耗时（工作日）",
      el: HX_END_TIME_AVERAGE_BAR,
      tooltips: "数据也可见上表",
      span: 3
    },
    {
      title: "核销已完结平均耗时（工作日）趋势图",
      el: HX_END_TIME_AVERAGE_LINE,
      tooltips: "办结的单据，统计其平均耗时，按工作日 8.30-17.30 每天7.5h核销",
      span: 3
    }
  ]);
  const yfOrderCountBarInst = ref(null);
  const hxOrderCountBarInst = ref(null);
  const yfEndTimeAverageBarInst = ref(null);
  const hxEndTimeAverageBarInst = ref(null);
  const yfEndTimeAverageLineInst = ref(null);
  const hxEndTimeAverageLineInst = ref(null);
  const yfOnceClearRateBarInst = ref(null);
  const hxOnceClearRateBarInst = ref(null);
  const yfAmountPieInst = ref(null);
  const hxAmountPieInst = ref(null);
  function initChartInst() {
    if (!yfOrderCountBarInst.value) {
      yfOrderCountBarInst.value = echarts.init(
        document.getElementById(YF_ORDER_COUNT_BAR)
      );
    }
    if (!hxOrderCountBarInst.value) {
      hxOrderCountBarInst.value = echarts.init(
        document.getElementById(HX_ORDER_COUNT_BAR)
      );
    }
    if (!yfEndTimeAverageBarInst.value) {
      yfEndTimeAverageBarInst.value = echarts.init(
        document.getElementById(YF_END_TIME_AVERAGE_BAR)
      );
    }
    if (!hxEndTimeAverageBarInst.value) {
      hxEndTimeAverageBarInst.value = echarts.init(
        document.getElementById(HX_END_TIME_AVERAGE_BAR)
      );
    }
    if (!yfEndTimeAverageLineInst.value) {
      yfEndTimeAverageLineInst.value = echarts.init(
        document.getElementById(YF_END_TIME_AVERAGE_LINE)
      );
    }
    if (!hxEndTimeAverageLineInst.value) {
      hxEndTimeAverageLineInst.value = echarts.init(
        document.getElementById(HX_END_TIME_AVERAGE_LINE)
      );
    }
    if (!yfOnceClearRateBarInst.value) {
      yfOnceClearRateBarInst.value = echarts.init(
        document.getElementById(YF_ONCE_CLEAR_RATE_BAR)
      );
    }
    if (!hxOnceClearRateBarInst.value) {
      hxOnceClearRateBarInst.value = echarts.init(
        document.getElementById(HX_ONCE_CLEAR_RATE_BAR)
      );
    }
    if (!yfAmountPieInst.value) {
      yfAmountPieInst.value = echarts.init(
        document.getElementById(YF_AMOUNT_PIE)
      );
    }
    if (!hxAmountPieInst.value) {
      hxAmountPieInst.value = echarts.init(
        document.getElementById(HX_AMOUNT_PIE)
      );
    }
  }
  function disposeChartInst() {
    const instList = [
      yfOrderCountBarInst,
      hxOrderCountBarInst,
      yfEndTimeAverageBarInst,
      hxEndTimeAverageBarInst,
      yfEndTimeAverageLineInst,
      hxEndTimeAverageLineInst,
      yfOnceClearRateBarInst,
      hxOnceClearRateBarInst,
      yfAmountPieInst,
      hxAmountPieInst
    ];
    instList.forEach(item => {
      if (item.value) {
        item.value.dispose();
        item.value = null;
      }
    });
  }
  const getChartsData = async () => {
    initChartInst();
    const yfLineParams = years.map(year => {
      return {
        customType: "YF",
        procStartYear: year.value,
        code: previewParams.value.code,
        year: previewParams.value.year
      };
    });
    const hxLineParams = years.map(year => {
      return {
        customType: "HX",
        procStartYear: year.value,
        code: previewParams.value.code,
        year: previewParams.value.year
      };
    });
    const PromissList = [
      dashboard.subsidyReportCharts({
        customType: "YF",
        ...previewParams.value
      }),
      dashboard.subsidyReportCharts({
        customType: "HX",
        ...previewParams.value
      }),
      dashboard.subsidyTimeBar({
        customType: "YF",
        ...previewParams.value
      }),
      dashboard.subsidyTimeBar({
        customType: "HX",
        ...previewParams.value
      }),
      dashboard.subsidyTimelines(yfLineParams),
      dashboard.subsidyTimelines(hxLineParams)
    ];
    const resList = await Promise.all(PromissList);
    setCountBarData(yfOrderCountBarInst, resList[0]);
    setCountBarData(hxOrderCountBarInst, resList[1]);
    setOnceClearBarData(yfOnceClearRateBarInst, tableDatas.value[1]);
    setOnceClearBarData(hxOnceClearRateBarInst, tableDatas.value[2]);
    setAmountPieData(yfAmountPieInst, tableDatas.value[1], amounts => {
      return amounts[3].issuedAmount + amounts[1].issuedAmount;
    });
    setAmountPieData(hxAmountPieInst, tableDatas.value[2], amounts => {
      return amounts[4].issuedAmount + amounts[2].issuedAmount;
    });
    setTimeBarData(yfEndTimeAverageBarInst, resList[2]);
    setTimeBarData(hxEndTimeAverageBarInst, resList[3]);
    setTimeLineDataWithYear(
      yfEndTimeAverageLineInst,
      resList[4],
      previewParams
    );
    setTimeLineDataWithYear(
      hxEndTimeAverageLineInst,
      resList[5],
      previewParams
    );
  };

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

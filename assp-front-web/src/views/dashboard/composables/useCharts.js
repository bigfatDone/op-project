import PreviewCharts from "../components/PreviewCharts";
import { amountToWan } from "./useAmountReport";
const ICON_PATH = {
  OPEN:
    "path://M395.731085 571.196755l10.18176 10.18176q4.072704 4.072704 8.145408 7.63632t8.145408 7.63632l12.218112 12.218112q20.363521 20.363521 16.290817 35.636161t-25.454401 35.636161q-9.163584 10.18176-30.036193 31.054369t-44.799745 45.308833-46.32701 46.836098-34.617985 35.636161q-18.327169 18.327169-25.454401 32.072545t6.109056 26.981665q9.163584 9.163584 23.418049 24.436225t24.436225 25.454401q17.308993 17.308993 12.7272 30.545281t-30.036193 15.27264q-26.472577 3.054528-59.05421 7.127232t-67.199618 7.63632-67.708706 7.63632-60.581474 7.127232q-26.472577 3.054528-36.654337-6.618144t-8.145408-34.108897q2.036352-25.454401 5.599968-57.017858t7.63632-64.654178 7.63632-65.672354 6.618144-60.072386q3.054528-29.527105 16.799905-37.672513t31.054369 9.163584q10.18176 10.18176 26.472577 24.945313t27.490753 25.963489 21.381697 7.127232 23.418049-16.290817q13.236288-13.236288 36.145249-36.654337t47.854274-48.363362 48.363362-48.87245 37.672513-38.181601q6.109056-6.109056 13.745376-11.709024t16.799905-7.63632 18.836257 1.018176 20.872609 13.236288zM910.928158 58.036034q26.472577-3.054528 36.654337 6.618144t8.145408 34.108897q-2.036352 25.454401-5.599968 57.017858t-7.63632 64.654178-7.63632 66.181442-6.618144 60.581474q-3.054528 29.527105-16.799905 37.163425t-31.054369-9.672672q-10.18176-10.18176-27.999841-26.472577t-29.018017-27.490753-19.345345-9.672672-20.363521 13.745376q-14.254464 14.254464-37.163425 37.672513t-48.363362 49.381538-49.890626 50.399714l-37.672513 37.672513q-6.109056 6.109056-13.236288 12.218112t-15.781729 9.163584-18.327169 1.018176-19.854433-13.236288l-38.690689-38.690689q-20.363521-20.363521-17.818081-37.163425t22.908961-37.163425q9.163584-9.163584 30.545281-31.054369t45.817921-46.32701 47.345186-47.854274 36.145249-35.636161q18.327169-18.327169 22.908961-30.036193t-8.654496-24.945313q-9.163584-9.163584-21.890785-22.399873t-22.908961-23.418049q-17.308993-17.308993-12.7272-30.545281t30.036193-16.290817 58.545122-7.127232 67.708706-7.63632 67.708706-7.63632 60.581474-7.127232z"
};

/**
 *  生成工具栏，并且缓存当前图表option配置
 * @param {*} option
 * @param {*} inst
 * @returns
 */
function createToolBox(option, inst) {
  const _options = JSON.parse(JSON.stringify(option));
  return {
    feature: {
      saveAsImage: {
        title: "保存图片"
      },
      myOpen: {
        show: true,
        title: "展开",
        icon: ICON_PATH.OPEN,
        onclick: function() {
          PreviewCharts({
            option: _options,
            chartInst: inst
          });
        }
      }
    }
  };
}

function handleClassifyLabels(labels) {
  const LABEL_MAPS = [
    {
      key: "第一事业部",
      value: "一部"
    },
    {
      key: "集成家居",
      value: "衣柜"
    },
    {
      key: "第二事业部",
      value: "二部"
    },
    {
      key: "厨房",
      value: "厨房"
    },
    {
      key: "第三事业部",
      value: "三部"
    },
    {
      key: "整装",
      value: "整装"
    },
    {
      key: "欧铂尼门类",
      value: "木门"
    },
    {
      key: "欧铂丽营销线",
      value: "欧铂丽"
    },
    {
      key: "金属门窗",
      value: "门窗"
    },
    {
      key: "软装",
      value: "软装"
    },
    {
      key: "卫浴",
      value: "软装"
    },
    {
      key: "广分",
      value: "广分"
    },
    {
      key: "广州分公司",
      value: "广分"
    },
    {
      key: "miform",
      value: "miform"
    },
    {
      key: "工程",
      value: "工程"
    },
    {
      key: "外贸",
      value: "海外"
    },
    {
      key: "零售",
      value: "零售"
    },
    {
      key: "优材",
      value: "优材"
    }
  ];
  if (typeof labels === "string") {
    const _item = LABEL_MAPS.find(_i => labels.indexOf(_i.key) > -1);
    if (_item) {
      return _item.value;
    }
    return labels;
  }

  // 如果labels中有LABEL_MAPS中的key，替换成value
  const _labels = labels.map(item => {
    const _item = LABEL_MAPS.find(_i => item.indexOf(_i.key) > -1);
    if (_item) {
      return _item.value;
    }
    return item;
  });
  return _labels;
}

export function useCharts() {
  // 单量统计柱状图
  function setCountBarData(inst, resData) {
    const { dptListList, doneList, requestList } = resData;
    let labels = [];
    let source = [];
    let originData = [];
    dptListList.forEach((item, index) => {
      if (item !== "汇总") {
        originData.push({
          label: item,
          source: [requestList[index], doneList[index]]
        });
      }
    });
    //根据requestList 和 doneList总和排序
    originData = originData.sort((a, b) => {
      return (
        b.source.reduce((acc, cur) => acc + cur, 0) -
        a.source.reduce((acc, cur) => acc + cur, 0)
      );
    });
    // 生成lables和source
    labels = originData.map(item => item.label);
    source = originData.map(item => item.source);

    const option = {
      legend: {},
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        }
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      xAxis: {
        type: "category",
        axisLabel: {
          interval: 0,
          rotate: 10,
          align: "center",
          margin: 20
        },
        data: labels
      },
      yAxis: {},
      series: [
        {
          type: "bar",
          name: "申请单量",
          data: source.map((item, index) => {
            return item[0];
          })
        },
        {
          type: "bar",
          name: "完结单量",
          data: source.map(item => {
            return item[1];
          })
        }
      ]
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.xAxis.data = handleClassifyLabels(option.xAxis.data);
    inst.value.setOption(option);
  }

  /**
   * 通用柱状图配置
   * resData数据结构
   * [
   *  {
   *   label: '一部',
   *   source: [1, 2]
   * }
   * ]
   */
  function setBaseCountBarData(inst, resData, series) {
    let labels = [];
    let source = [];
    resData = resData.sort((a, b) => {
      return (
        b.source.reduce((acc, cur) => acc + cur, 0) -
        a.source.reduce((acc, cur) => acc + cur, 0)
      );
    });
    // 生成lables和source
    labels = resData.map(item => item.label);
    source = resData.map(item => item.source);

    const option = {
      legend: {},
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        }
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      xAxis: {
        type: "category",
        axisLabel: {
          interval: 0,
          rotate: 25,
          align: "center",
          margin: 30
        },
        data: labels
      },
      yAxis: {},
      series: series.map((item, index) => {
        return {
          type: "bar",
          name: item,
          data: source.map(item => {
            return item[index];
          })
        };
      })
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.xAxis.data = handleClassifyLabels(option.xAxis.data);
    // 只展示前5个lables和series
    option.xAxis.data = option.xAxis.data.slice(0, 5);
    option.series = option.series.map(item => {
      item.data = item.data.slice(0, 5);
      return item;
    });
    inst.value.setOption(option);
  }

  // 已完结平均耗时柱状图
  function setTimeBarData(inst, resData) {
    let labels = resData.dptListList;
    let source = resData.avgWorkTimeList;
    source.pop();
    labels.pop();
    // 将 labels 和 source 组合成一个新的数组
    let combined = labels.map((label, i) => [label, source[i]]);

    // 对新的数组进行排序
    combined.sort((a, b) => b[1] - a[1]);

    // 分离 labels 和 source
    labels = combined.map(item => item[0]);
    source = combined.map(item => item[1]);
    // 预设15种明亮的颜色
    const colors = [
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666",
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666",
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666"
    ];

    const option = {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        }
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      xAxis: {
        type: "category",
        axisLabel: {
          interval: 0,
          rotate: 10,
          align: "center",
          margin: 20
        },
        data: labels
      },
      yAxis: {},
      series: [
        {
          type: "bar",
          data: source.map((item, index) => {
            return {
              value: item,
              itemStyle: {
                color: colors[index]
              }
            };
          })
        }
      ]
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.xAxis.data = handleClassifyLabels(option.xAxis.data);
    inst.value.setOption(option);
  }

  // 一次性通过率柱状图
  function setOnceClearBarData(inst, resData) {
    let labels = [];
    let source = [];
    resData.forEach(item => {
      if (item.departmentName === "汇总") return;
      labels.push(item.departmentName);
      source.push(item.onePassPercent);
    });
    // 将 labels 和 source 组合成一个新的数组
    let combined = labels.map((label, i) => [label, source[i]]);

    // 对新的数组进行排序
    combined.sort((a, b) => b[1] - a[1]);

    // 分离 labels 和 source
    labels = combined.map(item => item[0]);
    source = combined.map(item => item[1]);
    // 预设15种明亮的颜色
    const colors = [
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666",
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666",
      "#5470C6",
      "#91CC75",
      "#6FB9D6",
      "#FAC858",
      "#EE6666"
    ];

    const option = {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          type: "shadow"
        },
        formatter: function(params) {
          const data = params[0];
          return data.name + ": " + data.value + "%";
        }
      },
      xAxis: {
        type: "category",
        axisLabel: {
          interval: 0,
          rotate: 10,
          align: "center",
          margin: 20
        },
        data: labels
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      yAxis: {
        axisLabel: {
          formatter: "{value}%"
        }
      },
      series: [
        {
          type: "bar",
          data: source.map((item, index) => {
            return {
              value: item,
              itemStyle: {
                color: colors[index]
              }
            };
          })
        }
      ]
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.xAxis.data = handleClassifyLabels(option.xAxis.data);
    inst.value.setOption(option);
  }

  // 耗时折线图
  function setTimeLineData(inst, resData) {
    const { dptListList, seriesList, xAxisList } = resData;
    const option = {
      tooltip: {
        trigger: "axis"
      },
      legend: {
        data: dptListList
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "3%",
        containLabel: true
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: xAxisList
      },
      yAxis: {
        type: "value"
      },
      series: seriesList.map(item => {
        item.type = "line";
        return item;
      })
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.xAxis.data = handleClassifyLabels(option.xAxis.data);
    inst.value.setOption(option);
  }

  // 已完结平均耗时折线图（带年份）过滤
  function setTimeLineDataWithYear(inst, resList, previewParams) {
    let searchYears = "";
    if (previewParams.value.year) {
      searchYears = previewParams.value.year;
    } else if (previewParams.value.applyStartDt !== "") {
      searchYears = new Date(
        parseInt(previewParams.value.applyStartDt)
      ).getFullYear(); //补贴申报年份
    }
    const years = resList.map(item => item.year);
    let yearsIndex = years.findIndex(val => val == searchYears);
    // 默认所有数据的dpList和xAxisList都是一样的
    const { deptList, xAxisList, seriesList: subSeriesList } = resList[0].res;
    const seriesList = resList.map(item => {
      return {
        series: item.res.seriesList
      };
    });
    if (seriesList.every(item => item.series.length === 0)) {
      return;
    }
    const baseOption = {
      tooltip: {
        trigger: "axis"
      },
      timeline: {
        data: years,
        axisType: "category",
        autoPlay: false,
        currentIndex: yearsIndex
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      legend: {
        data: deptList
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: 70,
        containLabel: true
      },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: xAxisList
      },
      yAxis: {
        type: "value"
      },
      series: subSeriesList.map(item => {
        const _i = {
          type: "line"
        };
        return _i;
      })
    };
    const options = seriesList;
    const toolbox = createToolBox(
      {
        baseOption,
        options
      },
      inst.value
    );
    baseOption.toolbox = toolbox;
    delete baseOption.legend;
    inst.value.setOption({
      baseOption,
      options
    });
  }

  // 金额饼图
  function setAmountPieData(inst, resData, handleValue) {
    const data = resData.reduce((acc, cur) => {
      if (cur.departmentName === "汇总") return acc;
      let value = 0;
      // 如果没有传handleValue，默认取第一个，第一个代表总金额
      if (handleValue && typeof handleValue === "function") {
        value = handleValue(cur.amounts);
      } else {
        value = cur.amounts[0] ? cur.amounts[0].issuedAmount : 0;
      }
      acc.push({
        name: cur.departmentName,
        value
      });
      return acc;
    }, []);
    const option = {
      tooltip: {
        trigger: "item",
        formatter: function(params) {
          return params.name + ": " + amountToWan(params.value) + "万元";
        }
      },
      toolbox: {
        right: 20,
        feature: {
          saveAsImage: {
            title: "保存图片"
          }
        }
      },
      series: [
        {
          type: "pie",
          radius: ["40%", "70%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 10,
            borderColor: "#fff",
            borderWidth: 2
          },
          label: {
            show: true
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: "bold"
            }
          },
          data: data
        }
      ]
    };
    const toolbox = createToolBox(option, inst.value);
    option.toolbox = toolbox;
    option.series[0].data = option.series[0].data.map(item => {
      item.name = handleClassifyLabels(item.name);
      return item;
    });
    inst.value.setOption(option);
  }

  return {
    setBaseCountBarData,

    setCountBarData,
    setTimeBarData,
    setOnceClearBarData,
    setTimeLineData,
    setTimeLineDataWithYear,

    setAmountPieData
  };
}

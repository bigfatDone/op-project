import * as echarts from "echarts";
import { calMaxAndMin } from "@/views/dashboard/composables/useChartInterval";

export default function useDecorationSample() {
  function initChart(elId, item) {
    const chartDom =
      typeof elId === "string" ? document.getElementById(elId) : elId;
    const myChart = echarts.init(chartDom);
    chartDom && item && myChart.setOption(item);
  }

  function setChartData(chartDomes) {
    return chartDomes.map(group => {
      group.chartDomes = group.chartDomes.map(chart => {
        const temp = JSON.parse(JSON.stringify(option));
        temp.legend.data = chart.data.filter(d => d.chart).map(d => d.name);
        temp.name = chart.name;
        temp.summary = chart.summary;
        temp.grid = {
          bottom: "28px",
          top: "32px"
        };
        // X坐标设置
        temp.xAxis[0].data = chart.xAxis;
        // Y坐标设置开始
        // 计算 Y 轴最大值和最小值
        const _chartLineData = chart.data.find(d => d.type === "line");
        const _chartBarData = chart.data.find(d => d.type === "bar");
        const { yAxisRange } = calMaxAndMin(
          _chartBarData.data,
          _chartLineData.data
        );
        console.info("yAxisRange", yAxisRange);
        temp.belongClassifyTypeValue = chart.belongClassifyTypeValue;
        temp.yAxis = chart.yAxis.map((yAxis, index) => {
          if (Object.hasOwnProperty.call(yAxis, "interval")) {
            delete yAxis.interval;
          }
          const _yAxis = {
            type: "value",
            ...yAxis,
            // alignTicks: index === 1, // 自动对齐刻度线
            ...yAxisRange[index],
            axisLabel: {
              formatter: "{value}"
            }
          };

          if (index === 1) {
            _yAxis.alignTicks = true;
          }
          return _yAxis;
        });
        chart.data
          .filter(d => d.chart)
          .forEach((value, index) => {
            temp.series[index].data = value.data;
            temp.series[index].type = value.type;
            temp.series[index].name = value.name;
            temp.series[index].color = value.color;
            // 柱状图设置柱状宽
            if (value.type === "bar") {
              temp.series[index].barWidth = "40px";
            }
            if (value.type === "line") {
              // 调整 xAxis 的 data 属性来实现整体偏移
              // temp.xAxis.data = temp.xAxis.data.map(d => {
              //   return {
              //     value: d,
              //     offset: 20 // 向右偏移 20 个像素
              //   };
              // });
              temp.series[index].data = value.data;
              console.log(temp.series[index].data);
            }

            const _yAxisIndex = chart.yAxis.findIndex(
              _ => _.name === value.unit
            );
            temp.series[index].yAxisIndex =
              _yAxisIndex === -1 ? 0 : _yAxisIndex;

            temp.series[index].label = {
              show: true,
              position: "top",
              textStyle: {
                fontSize: 14
              }
            };
            // 单位设置
            if (value.unit === "%") {
              temp.series[index].label.formatter = ({ value }) => `${value}%`;
            }
          });
        // 移动元素排序
        const moveLastToFirst = function(arr) {
          if (arr.length === 0) {
            return arr; // 如果数组为空，直接返回
          }
          return [arr[arr.length - 1], ...arr.slice(0, arr.length - 1)];
        };
        temp.series = moveLastToFirst(temp.series);
        // 表格数据设置
        temp.tableData = {
          data: chart.data
            .filter(d => d.table)
            .map(s => [
              s.name,
              ...s.data.map(num =>
                s.unit === "%" && num !== null ? num + "%" : num
              )
            ]),
          columns: ["事业部", ...chart.xAxis]
        };
        return temp;
      });
      return group;
    });
  }

  return {
    initChart,
    setChartData
  };
}

const option = {
  tooltip: {
    trigger: "axis",
    axisPointer: {
      type: "cross",
      crossStyle: {
        color: "#999"
      }
    }
  },
  toolbox: {
    feature: {
      // dataView: { show: true, readOnly: false },
      // magicType: { show: true, type: ["line", "bar"] },
      // restore: { show: true },
      // saveAsImage: { show: true }
    }
  },
  legend: {
    data: ["上一年度", "2024年度", "同比"]
  },
  xAxis: [
    {
      type: "category",
      data: [
        "第一事业部",
        "第二事业部",
        "第三事业部",
        "欧铂尼",
        "欧铂丽",
        "软装",
        "欧图",
        "miform"
      ],
      axisPointer: {
        type: "shadow",
        offsetX: 50
      }
    }
  ],
  yAxis: [
    {
      type: "value",
      name: "天",
      min: 0,
      max: 30,
      interval: 5,
      axisLabel: {
        formatter: "{value}"
      }
    },
    {
      type: "value",
      name: "%",
      // min: -100,
      // max: 100,
      interval: 10,
      axisLabel: {
        formatter: "{value}"
      }
    }
  ],
  series: [
    {
      name: "上一年度",
      type: "bar",
      color: "#EBEBEB",
      tooltip: {
        valueFormatter: function(value) {
          return value + " ml";
        }
      },
      data: [2.0, 4.9, 7.0, 23.2, 25.6, 46.7, 20.6, 14.2, 32.6, 12.0, 6.4, 3.3]
    },
    {
      name: "2024年度",
      type: "bar",
      yAxisIndex: 0,
      color: "#6EB9D6",
      tooltip: {
        valueFormatter: function(value) {
          return value;
        }
      },
      data: [2.6, 5.9, 9.0, 26.4, 28.7, 12.7, 34.6, 66.2, 32.7, 18.8, 6.0, 2.3]
    },
    {
      name: "同比",
      type: "line",
      yAxisIndex: 1,
      showSymbol: true,
      color: "#F7A84B",
      tooltip: {
        valueFormatter: function(value) {
          return value;
        }
      },
      data: [
        2.0,
        2.2,
        3.3,
        4.5,
        -6.3,
        10.2,
        20.3,
        23.4,
        -23.0,
        -16.5,
        12.0,
        6.2
      ],
      label: {
        show: true,
        position: "top",
        textStyle: {
          fontSize: 14
        }
      }
    }
  ]
};

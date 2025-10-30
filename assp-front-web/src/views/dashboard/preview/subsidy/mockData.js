export default [
  {
    name: "装修样品补贴",
    remark: "",
    chartDomes: [
      {
        name: "装修样品补贴单均耗时(天)",
        summary: "按工作日7.25小时核算",
        yAxis: [
          {
            name: "天",
            interval: 50,
            position: "left"
          },
          {
            name: "%",
            interval: 50,
            position: "right"
          }
        ],
        xAxis: [
          "第一事业部",
          "第二事业部",
          "第三事业部",
          "欧铂尼",
          "欧铂丽",
          "软装",
          "欧图",
          "miform"
        ],
        data: [
          {
            name: "单均耗时同比(%)",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "line",
            unit: "%",
            color: "#F7A84B",
            table: true,
            chart: true
          },
          {
            name: "上一年度",
            type: "bar",
            unit: "天",
            color: "#999",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            table: false,
            chart: true
          },
          {
            name: "同比排名",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            unit: null,
            table: true,
            chart: false
          },
          {
            name: "单均耗时(天)",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "bar",
            unit: "天",
            color: "#6EB9D6",
            table: true,
            chart: true
          },
          {
            name: "单均耗时排名",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            unit: null,
            table: true,
            chart: false
          }
        ]
      },
      {
        name: "装修样品补贴单均审核人数",
        yAxis: [
          {
            name: "天",
            interval: 50,
            position: "left"
          },
          {
            name: "%",
            interval: 50,
            position: "right"
          }
        ],
        xAxis: [
          "第一事业部",
          "第二事业部",
          "第三事业部",
          "欧铂尼",
          "欧铂丽",
          "软装",
          "欧图",
          "miform"
        ],
        data: [
          {
            name: "单均耗时同比(%)",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "line",
            unit: "%",
            color: "#F7A84B",
            table: true,
            chart: true
          },
          {
            name: "上一年度",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "bar",
            unit: "天",
            color: "#999",
            table: false,
            chart: true
          },
          {
            name: "同比排名",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: null,
            unit: null,
            table: true,
            chart: false
          },
          {
            name: "单均耗时(天)",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "bar",
            unit: "天",
            color: "#6EB9D6",
            table: true,
            chart: true
          },
          {
            name: "单均耗时排名",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: null,
            unit: null,
            table: true,
            chart: false
          }
        ]
      },
      {
        name: "装修样品补贴每平方补贴金额(元)",
        yAxis: [
          {
            name: "天",
            interval: 50,
            position: "left"
          },
          {
            name: "%",
            interval: 50,
            position: "right"
          }
        ],
        xAxis: [
          "第一事业部",
          "第二事业部",
          "第三事业部",
          "欧铂尼",
          "欧铂丽",
          "软装",
          "欧图",
          "miform"
        ],
        data: [
          {
            name: "单均耗时同比(%)",
            type: "line",
            unit: "%",
            color: "#F7A84B",
            table: true,
            chart: true,
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8]
          },
          {
            name: "上一年度",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            type: "bar",
            unit: "天",
            color: "#999",
            table: false,
            chart: true
          },
          {
            name: "同比排名",
            type: null,
            unit: null,
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            table: true,
            chart: false
          },
          {
            name: "单均耗时(天)",
            type: "bar",
            unit: "天",
            color: "#6EB9D6",
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            table: true,
            chart: true
          },
          {
            name: "单均耗时排名",
            type: null,
            unit: null,
            data: [0, 1, 2, 3, 4, 5, 6, 7, 8],
            table: true,
            chart: false
          }
        ]
      }
    ]
  }
];

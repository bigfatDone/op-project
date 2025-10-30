import { FLOW_STATUS } from "@/helper/constant";
// import elementDate from "element-ui/lib/utils/date";
export default function({ business_type, type }, ucDicData) {
  const data = [
    {
      business_type: "内部需求",
      tableKeyList: [
        {
          prop: "bpmProInstId",
          label: "流程编号",
          width: 200
        },
        {
          prop: "bpmProInstSubject",
          label: "标题",
          width: 290,
          fixed: "left",
          showTooltip: true,
          render: (h, ctx) => {
            if (ctx.props.row.bpmProInstSubject) {
              return h("div", [
                h(
                  "button",
                  {
                    class: { "el-button el-button--text": true },
                    on: {
                      click: () => {
                        ctx.parent.viewInfo(ctx.props.row);
                      }
                    }
                  },
                  ctx.props.row.bpmProInstSubject
                )
              ]);
            } else {
              return <span>-</span>;
            }
          }
        },
        {
          prop: "statusName",
          label: "审核状态",
          width: 140
        },
        { prop: "bpmTaskName", label: "当前节点" },
        {
          prop: "businessLineId",
          label: "所属事业部",
          width: 160,
          format: key => {
            return ucDicData.ROOT_market_classify.reduce((prev, cur) => {
              if (cur.value === key) prev = cur.label;
              return prev;
            }, "");
          }
        },
        {
          prop: "type",
          label: "补贴类型",
          width: 120,
          format: key => {
            return ucDicData.ROOT_ASSP_main_subsidy_type.reduce((prev, cur) => {
              if (cur.value === key) prev = cur.label;
              return prev;
            }, "");
          }
        },
        {
          prop: "year",
          label: "所属年份",
          width: 150
        },
        {
          prop: "applicantName",
          label: "申请人"
        },
        {
          prop: "bpmProInstCreateTime",
          label: "申请时间",
          width: 180
        }
      ],
      exportSheets: [
        {
          sheetName: "内部需求填报",
          headers: [
            {
              headerName: "流程编号",
              field: "bpmProInstId"
            },
            {
              headerName: "标题",
              field: "bpmProInstSubject"
            },
            {
              headerName: "审核状态",
              field: "bpmProInstStatus",
              format: {
                type: "DICT",
                enumFormat: Object.keys(FLOW_STATUS).map(key => {
                  return {
                    key: key,
                    value: FLOW_STATUS[key]
                  };
                })
              }
            },
            {
              headerName: "当前节点",
              field: "bpmTaskName"
            },
            {
              headerName: "当前处理人",
              field: "qualfiedNames"
            },
            {
              headerName: "所属事业部",
              field: "businessLineId",
              format: {
                type: "DICT",
                enumFormat: ucDicData.ROOT_market_classify.map(item => {
                  return {
                    value: item.label,
                    key: item.value
                  };
                })
              }
            },
            {
              headerName: "补贴类型",
              field: "type",
              format: {
                type: "DICT",
                enumFormat: ucDicData.ROOT_ASSP_main_subsidy_type.map(item => {
                  return {
                    value: item.label,
                    key: item.value
                  };
                })
              }
            },
            {
              headerName: "所属年份",
              field: "year"
            },
            {
              headerName: "申请人",
              field: "applicantName"
            },
            {
              headerName: "申请时间",
              field: "applicantDt",
              format: {
                type: "TIME",
                timeFormat: "yyyy-MM-dd HH:mm:ss"
              }
            },
            {
              headerName: "财务-评审人",
              field: "financialReviewer"
            },
            {
              headerName: "财务-可行性评估",
              field: "financialFeasibility"
            },
            {
              headerName: "财务-评审意见",
              field: "financialApprovalOpinion"
            },
            {
              headerName: "行政-评审人",
              field: "administrativeReviewer"
            },
            {
              headerName: "行政-可行性评估",
              field: "administrativeFeasibility"
            },
            {
              headerName: "行政-评审意见",
              field: "administrativeApprovalOpinion"
            },
            {
              headerName: "审计-评审人",
              field: "auditReviewer"
            },
            {
              headerName: "审计-可行性评估",
              field: "auditFeasibility"
            },
            {
              headerName: "审计-评审意见",
              field: "auditApprovalOpinion"
            },
            {
              headerName: "督导-评审人",
              field: "supervisionReviewer"
            },
            {
              headerName: "督导-可行性评估",
              field: "supervisionFeasibility"
            },
            {
              headerName: "督导-评审意见",
              field: "supervisionApprovalOpinion"
            },
            {
              headerName: "营销信息中心-评审人",
              field: "informatizationReviewer"
            },
            {
              headerName: "营销信息中心-问题归类",
              field: "informatizationQuestionCategory"
            },
            {
              headerName: "营销信息中心-可行性评估",
              field: "informatizationFeasibility"
            },
            {
              headerName: "营销信息中心-评审意见",
              field: "informatizationApprovalOpinion"
            }
          ]
        }
      ]
    }
  ];
  let result;
  data.map(_ => {
    if (_.business_type === business_type) {
      result = type === "export" ? _.exportSheets : _.tableKeyList;
    }
  });
  return result;
}

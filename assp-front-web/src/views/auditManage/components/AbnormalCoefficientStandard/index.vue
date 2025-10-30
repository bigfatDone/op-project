<template>
  <div class="container">
    <div class="btn">
      <!-- <el-button size="small" type="primary"> 导出全部字段</el-button> -->
      <el-button size="small" type="primary" @click="exportAuditReportData">
        导出</el-button
      >
      <op-table-header-config
        v-if="showTable"
        table-id="coefficientStandard"
        class="config"
      ></op-table-header-config>
    </div>
    <div>
      <op-table
        v-if="showTable"
        table-id="coefficientStandard"
        :data="tableData"
        :maxHeight="700"
        v-loading="loading"
        :headerCellClassName="headerClass"
      >
        <op-column
          v-for="(column, index) in tableHeader"
          :key="column.prop + index"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :hidden="column.hidden"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        >
        </op-column>
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewInfo(scope.row)"
              >查看
            </el-button>
          </template>
        </op-column>
      </op-table>
    </div>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import moment from "moment"; //日期格式化插件
import { downloadFile } from "@/helper/tool";
import { FLOW_CENTER_STATUS } from "@/helper/constant";
import ViewMatchRules from "../ViewMatchRules";
import { useAbnormalExport } from "@/views/auditManage/composables/useAbnormalExport";

import { defineComponent, ref, onMounted, watch, toRefs } from "vue-demi";
import { Message, Loading } from "element-ui";
import audit from "@/api/audit";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";

export default defineComponent({
  name: "AbnormalCoefficientStandard",
  components: {
    SearchArea
  },
  props: {
    tableData: {
      type: Array,
      default() {
        return [];
      }
    },
    dictTypeList: {
      type: Array,
      default() {
        return [];
      }
    }
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { standardHeader } = useAbnormalExport();
    const { tableData, dictTypeList } = toRefs(props);
    const showTable = ref(false);
    const tableHeader = ref([
      {
        prop: "title",
        label: "标题",
        width: 400,
        fixed: "left",
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row);
                }
              }
            },
            props.row.title
          );
        }
      },
      {
        prop: "instId",
        label: "单号",
        width: "150"
      },
      {
        prop: "status",
        label: "单据状态",
        width: "150",
        template: (h, props) => {
          return h("span", FLOW_CENTER_STATUS[props.row.status]);
        }
      },
      {
        prop: "orgName",
        label: "商场名称",
        width: "150"
      },
      {
        prop: "dyfo_ad_subsidy_assp_ba.belong_classify_type_name",
        label: "所属事业线",
        width: "150",
        hidden: true
      },
      {
        prop: "orgNo",
        label: "组织编码",
        width: "150"
      },
      {
        prop: "shopName",
        label: "店面名称",
        width: "150"
      },
      {
        prop: "shopCode",
        label: "店面编码",
        width: "150"
      },
      {
        prop: "scanDt",
        label: "排查异常时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.scanDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "subsidyDesc",
        label: "补贴申请描述",
        width: "250"
      },
      {
        prop: "startTime",
        label: "填报提交时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.startTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "endTime",
        label: "流程结束时间",
        width: "180",
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.endTime).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "yfBpmCost",
        label: "预发-BPM结算金额",
        width: "180"
      },
      {
        prop: "hxbpmCost",
        label: "核销-BPM结算金额",
        width: "180"
      }
    ]);
    const loading = ref(false);

    /**
     *  查看详情
     */
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.instId
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
    /**
     *  查看详情
     */
    function viewRule(row, type) {
      router.push({
        name: "auditManageRuleList",
        query: {
          type,
          id: row.auditInstConfigId,
          auditType: route.query.auditType
        }
      });
    }
    // 查看命中规则
    function handleRuleShow(row, ruleName, ruleNo) {
      ViewMatchRules({
        ruleParams: {
          auditInstConfigId: row.auditInstConfigId,
          versionNo: row.versionNo,
          ruleNo,
          ruleName
        }
      }).then(form => {
        // do nothing
      });
    }
    // 修改条件字段的表头样式
    function headerClass(val) {
      const { column } = val;
      if (column.label.indexOf("审计") !== -1) return "condition-header";
    }
    function initCondition() {
      if (tableData.value.length > 0 && tableData.value[0].content) {
        const head = JSON.parse(tableData.value[0].content).head;
        head.forEach(item => {
          let column = {
            prop: item.colKey,
            label: item.name,
            width: "180"
          };
          if (column.prop.indexOf("ji_suan_fang_shi") !== -1) {
            column.template = (h, props) => {
              const row = props.row[column.prop]
                ? Array.isArray(props.row[column.prop])
                  ? props.row[column.prop]
                  : [props.row[column.prop]]
                : [];
              let originObject;
              let originText;
              if (row && row.length > 0) {
                originObject = dictTypeList.value.filter(item => {
                  return row.includes(item.value);
                });
                originText = originObject.length
                  ? originObject.map(item => item.label).join(",")
                  : row;
              }
              return h("span", originText);
            };
          } else if (
            column.label.indexOf("系数") !== -1 &&
            item.type === "audit"
          ) {
            column.template = (h, props) => {
              let originText = props.row[column.prop];
              if (
                Array.isArray(props.row[column.prop]) &&
                props.row[column.prop].length > 1
              ) {
                props.row[column.prop].forEach((i, idx, own) => {
                  originText += `{${i}}${idx == own.length - 1 ? "" : ","}`;
                });
              }
              return h("span", originText);
            };
          }
          tableHeader.value.push(column);
        });
        tableHeader.value.push(
          {
            prop: "auditDesc",
            label: "审计备注",
            width: "180"
          },
          {
            prop: "matchCoeffContent",
            label: "命中系数规则",
            width: "180",
            template: (h, props) => {
              if (props.row.matchCoeffContent) {
                const peeks = props.row.matchCoeffContent.split(",");
                const conten = [];
                peeks.forEach((item, index) => {
                  conten.push(
                    h(
                      "el-link",
                      {
                        props: {
                          type: "primary"
                        },
                        on: {
                          click: () => {
                            handleRuleShow(props.row, "rule1", item);
                          }
                        }
                      },
                      `${index != 0 ? "，" : ""}${item}`
                    )
                  );
                });
                return h("div", conten);
              } else {
                return h("span", "");
              }
            }
          },
          {
            prop: "matchStandardContent",
            label: "命中标准规则",
            width: "180",
            template: (h, props) => {
              if (props.row.matchStandardContent) {
                const peeks = props.row.matchStandardContent.split(",");
                const conten = [];
                peeks.forEach((item, index) => {
                  conten.push(
                    h(
                      "el-link",
                      {
                        props: {
                          type: "primary"
                        },
                        on: {
                          click: () => {
                            handleRuleShow(props.row, "rule2", item);
                          }
                        }
                      },
                      `${index != 0 ? "，" : ""}${item}`
                    )
                  );
                });
                return h("div", conten);
              } else {
                return h("span", "");
              }
            }
          },
          {
            prop: "versionNo",
            label: "命中制度版本号-审计制度",
            width: "180",
            template: (h, props) => {
              return h(
                "el-link",
                {
                  props: {
                    type: "primary"
                  },
                  on: {
                    click: () => {
                      viewRule(props.row, "view");
                    }
                  }
                },
                props.row.versionNo
              );
            }
          }
        );
      }
      showTable.value = true;
    }
    function exportAuditReportData() {
      const headers = tableHeader.value.map(item => {
        let column = {
          headerName: item.label,
          field: item.prop
        };
        if (item.label.indexOf("时间") !== -1) {
          column.format = {
            type: "TIME",
            timeFormat: "yyyy-MM-dd HH:mm:ss"
          };
        } else if (item.prop == "status") {
          let enums = Object.keys(FLOW_CENTER_STATUS).map(key => {
            return { key, value: FLOW_CENTER_STATUS[key] };
          });
          column.format = {
            type: "DICT",
            enumFormat: enums
          };
        } else if (item.prop.indexOf("ji_suan_fang_shi") !== -1) {
          let enums = dictTypeList.value.map(item => {
            return { key: item.value, value: item.label };
          });
          column.format = {
            type: "DICT",
            enumFormat: enums
          };
        }
        return column;
      });
      const params = {
        reportId: route.query.id,
        exportFileName: "系数标准明细",
        exportSheets: [
          {
            sheetName: "系数标准明细",
            headers:
              route.params.year == "2023"
                ? [...headers, ...standardHeader.value]
                : headers
          }
        ]
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit.exportAuditReportData(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, "系数标准异常明细.xlsx");
      });
    }
    onMounted(() => {
      initCondition();
    });
    return {
      viewInfo,
      exportAuditReportData,
      showTable,
      tableHeader,
      headerClass,
      loading
    };
  }
});
</script>
<style lang="scss" scoped>
.container {
  .btn {
    margin-bottom: 10px;
    justify-content: flex-end;
    display: flex;
    .config {
      margin-left: 10px;
    }
  }
  .tips {
    color: rgb(55, 65, 81);
    font-weight: bold;
    vertical-align: bottom;
  }
}
</style>
<style lang="postcss">
.container {
  .condition-header {
    background-color: #fdf6ed !important;
  }
}
</style>

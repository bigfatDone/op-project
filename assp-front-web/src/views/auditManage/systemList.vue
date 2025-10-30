<template>
  <div>
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="reset"
        :showSearchBtn="true"
        ref="searchArea"
      >
      </search-area>
    </div>
    <div>
      <op-table :data="tableData" :maxHeight="700" v-loading="loading">
        <op-column
          v-for="column in tableHeader"
          :key="column.prop"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        ></op-column>
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('edit_audit')"
              @click="handleClick('edit', scope.row)"
              >编辑</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleClick('version', scope.row)"
              >查看所有版本</el-button
            >
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('execute_audit_detail')"
              @click="handleClick('execute', scope.row)"
              >执行排查</el-button
            >
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useRouter } from "@/hooks/useVueApi";

import { defineComponent, ref, onMounted } from "vue-demi";
import { useMergeClassify } from "@/views/marketSubsidy/composables/useMergeClassify";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import audit from "@/api/audit";
import Permission from "@/mixins/permission";
import ExecuteCheck from "./components/ExecuteCheck";
import moment from "moment"; //日期格式化插件
import { Message } from "element-ui";
import customerServiceRobot from "@/components/customerServiceRobot/index";

export default defineComponent({
  name: "systemList",
  mixins: [Permission],
  components: {
    SearchArea,
    customerServiceRobot
  },
  setup() {
    const router = useRouter();
    const { getSortClassify } = useMergeClassify();
    const { classifyList } = useSystemSelect();
    const auditTypeList = ref([
      {
        value: "coefficient_standard",
        label: "系数,标准"
      },
      {
        value: "store_properties",
        label: "店面属性"
      }
    ]);
    const tableHeader = ref([
      {
        prop: "belongMarketClassifyName",
        label: "所属事业线",
        width: 150
      },
      {
        prop: "year",
        label: "年份",
        width: 150
      },
      {
        prop: "subsidyType",
        label: "补贴类型",
        width: 150,
        template: (h, props) => {
          let txt = SUBSIDY_TYPE_LIST.find(
            item => item.value === props.row.subsidyType
          );
          return h("span", txt && txt.label);
        }
      },
      {
        prop: "subSubsidyType",
        label: "子补贴类型",
        width: 150
      },
      {
        prop: "auditType",
        label: "审计类型",
        width: 150,
        template: (h, props) => {
          let txt = auditTypeList.value.find(
            item => item.value === props.row.auditType
          );
          return h("span", txt && txt.label);
        }
      },
      {
        prop: "isVersionNo",
        label: "已生效版本号",
        width: 150,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(
                    {
                      id: props.row.mainAuditInstConfig.id,
                      auditType: props.row.auditType
                    },
                    "view"
                  );
                }
              }
            },
            props.row.mainAuditInstConfig &&
              props.row.mainAuditInstConfig.versionNo
          );
        }
      },
      {
        prop: "auditDt",
        label: "已生效版本时间",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            props.row.mainAuditInstConfig &&
              moment(
                props.row.mainAuditInstConfig &&
                  props.row.mainAuditInstConfig.auditDt
              ).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "versionNo",
        label: "当前版本号",
        width: 150,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary"
              },
              on: {
                click: () => {
                  viewInfo(props.row, "view");
                }
              }
            },
            props.row.versionNo
          );
        }
      },
      {
        prop: "status",
        label: "当前版本状态",
        width: 150,
        template: (h, props) => {
          let txt = "";
          switch (props.row.status) {
            case 0:
              txt = "草稿";
              break;
            case 1:
              txt = "已生效";
              break;
            default:
              txt = "";
              break;
          }
          return h(
            "span",
            {
              style: {
                color: props.row.status == 0 ? "#4B7902" : "#606266"
              }
            },
            txt
          );
        }
      },
      {
        prop: "lastUpdator",
        label: "更新人",
        width: 150
      },
      {
        prop: "lastUpdateDt",
        label: "更新时间",
        width: 150,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.lastUpdateDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      }
    ]);
    const paramsConfig = ref([
      {
        formType: "select",
        placeholder: "所属事业部",
        key: "belongMarketClassifyId",
        type: "base",
        options: []
      },
      {
        formType: "select",
        placeholder: "年份",
        key: "year",
        type: "base",
        options: (function() {
          const currentYear = new Date().getFullYear();
          return [
            {
              value: String(currentYear - 2),
              label: currentYear - 2
            },
            {
              value: String(currentYear - 1),
              label: currentYear - 1
            },
            {
              value: String(currentYear),
              label: "今年"
            },
            {
              value: String(currentYear + 1),
              label: currentYear + 1
            }
          ];
        })()
      },
      {
        formType: "select",
        placeholder: "补贴类型",
        key: "subsidyType",
        type: "base",
        options: SUBSIDY_TYPE_LIST
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });
    const searchParams = ref({
      belongMarketClassifyId: "",
      year: "",
      subsidyType: ""
    });

    function search() {
      const params = {
        ...searchParams.value,
        pageSize: pageParams.value.pageSize,
        pageNo: pageParams.value.pageNo
      };
      loading.value = true;
      audit
        .getAuditInstConfigList(params)
        .then(res => {
          tableData.value = res.rows;
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function reset() {
      pageParams.value.pageNo = 1;
      search();
    }
    /**
     *  查看详情
     */
    function viewInfo(row, type) {
      router.push({
        name: "auditManageRuleList",
        query: {
          type,
          id: row.id,
          auditType: row.auditType
        }
      });
    }
    function handleClick(type, row) {
      if (type === "execute") {
        executeCheck(row);
      } else if (type === "version") {
        router.push({
          name: "auditManageVersionList",
          query: {
            projectKey: row.projectKey
          }
        });
      } else if (type === "edit") {
        viewInfo(row, "edit");
      }
    }

    function executeCheck(row) {
      ExecuteCheck().then(form => {
        let params = {
          auditInstConfigId: row.id,
          scanStartDt: moment(form.time[0]).format("YYYY-MM-DD HH:mm:ss"),
          scanEndDt: moment(form.time[1]).format("YYYY-MM-DD HH:mm:ss")
        };
        loading.value = true;
        audit
          .executeCompare(params)
          .then(res => {
            Message.success("执行成功");
            search();
          })
          .finally(() => {
            loading.value = false;
          });
      });
    }
    function initCondition() {
      paramsConfig.value[0].options = getSortClassify(classifyList.value);
      reset();
    }
    onMounted(() => {
      setTimeout(() => {
        initCondition();
      }, 100);
    });
    return {
      handleClick,
      paramsConfig,
      tableHeader,
      tableData,
      pageParams,
      searchParams,
      search,
      reset,
      loading
    };
  }
});
</script>
<style lang="scss" scoped></style>

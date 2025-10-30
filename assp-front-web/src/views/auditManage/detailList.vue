<template>
  <div class="detail">
    <div class="tips">
      ①手动执行实时执行排查办结单据；②系统自动执行，每周一04:00:00开始把上周办结的单据中异常的单据查出来
    </div>
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="reset"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-popover
            placement="top-start"
            width="200"
            trigger="hover"
            content="查询条件事业线+年份+补贴类型需必填。导出1.导出通过制度规则计算出补贴金额后，业务修改金额的办结单据；2.导出已预发未核销但终止的； 3.导出预发后180天未核销且在途的；4.导出门店多次申请且办结的。"
          >
            <el-button
              slot="reference"
              size="small"
              type="primary"
              class="effect"
              icon="el-icon-question"
              @click="handleAbnormal()"
              >导出其他异常</el-button
            >
          </el-popover>
        </template>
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
        >
          <template slot="header" v-if="column.prop == 'id1'">
            <el-popover
              placement="top-start"
              width="200"
              trigger="hover"
              content="查询条件事业线+年份+补贴类型需必填。导出1.导出通过制度规则计算出补贴金额后，业务修改金额的办结单据；2.导出已预发未核销但终止的； 3.导出预发后180天未核销且在途的；4.导出门店多次申请且办结的。"
            >
              <el-button
                slot="reference"
                size="small"
                type="text"
                class="effect"
                style="color: #606266;"
                icon="el-icon-question"
                >生效当前版本</el-button
              >
            </el-popover>
          </template>
        </op-column>
        <op-column label="操作" width="200" fixed="right">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleClick('abnormal', scope.row)"
              >查看异常明细
            </el-button>
            <el-button
              type="text"
              size="small"
              v-if="hasPermission('audit_manage_remark')"
              @click="handleClick('remark', scope.row)"
              >添加备注
            </el-button>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        @size-change="search()"
        @current-change="search()"
        :current-page.sync="pageParams.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        style="text-align: right;"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <select-dynamic-form
      ref="selectDynamicForm"
      :dynamicHeaders="dynamicHeaders"
      :abnormals="abnormals"
      @submit="handleSubmit"
    ></select-dynamic-form>
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import { defineComponent, ref, onMounted, computed } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";

import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { getAsspApiParams } from "@/helper";
import { useMergeClassify } from "@/views/marketSubsidy/composables/useMergeClassify";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import { useHeaders } from "@/views/marketSubsidy/composables/useHeaders";
import { getFlowCenterParams } from "@/helper";
import { downloadFile } from "@/helper/tool";
import audit from "@/api/audit";
import moment from "moment"; //日期格式化插件
import { Message, Loading } from "element-ui";
import Permission from "@/mixins/permission.js";

import SearchArea from "@/components/list/SearchArea.vue";
import SelectDynamicForm from "./components/SelectDynamicForm";
import AuditManageRemark from "./components/AuditManageRemark";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import customerServiceRobot from "@/components/customerServiceRobot/index";

export default defineComponent({
  name: "dtailList",
  mixins: [Permission],
  components: {
    SearchArea,
    SelectDynamicForm,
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
        label: "制度所属事业部",
        width: 180
      },
      {
        prop: "year",
        label: "年份",
        width: 120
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
        prop: "versionNo",
        label: "执行审计制度版本号",
        width: 180
      },
      {
        prop: "excepTotal",
        label: "异常单数",
        width: 120,
        template: (h, props) => {
          return h("span", String(props.row.excepTotal));
        }
      },
      {
        prop: "scanTotal",
        label: "排查总单数",
        width: 120,
        template: (h, props) => {
          return h("span", String(props.row.scanTotal));
        }
      },
      {
        prop: "scanDt",
        label: "排查异常时间",
        width: 200,
        template: (h, props) => {
          return h(
            "span",
            props.row.scanDt &&
              moment(props.row.scanDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "scanEndDt",
        label: "排查数据时间范围",
        width: 260,
        template: (h, props) => {
          return h(
            "span",
            moment(props.row.scanStartDt).format("YYYY-MM-DD HH:mm:ss") +
              " 至 " +
              moment(props.row.scanEndDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      },
      {
        prop: "remark",
        label: "备注",
        width: 360,
        template: (h, props) => {
          const divs = (props.row.remark && props.row.remark.split("\n")) || [];
          return h(
            "div",
            divs.map((item, index) => {
              return h(
                "div",
                { key: index, style: { textAlign: "left" } },
                item
              );
            })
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
              value: currentYear - 2,
              label: currentYear - 2
            },
            {
              value: currentYear - 1,
              label: currentYear - 1
            },
            {
              value: currentYear,
              label: "今年"
            },
            {
              value: currentYear + 1,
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
      },
      {
        formType: "input",
        placeholder: "版本号精确查询",
        key: "versionNo",
        type: "base"
      },
      {
        formType: "daterange",
        placeholder: "排查异常时间",
        startPlaceholder: "排查异常开始日期",
        endPlaceholder: "排查异常结束日期",
        key: "scanDt",
        type: "base"
      },
      {
        formType: "select",
        placeholder: "审计类型",
        key: "auditType",
        type: "base",
        options: (function() {
          return auditTypeList.value;
        })()
      }
    ]);
    const loading = ref(false);
    const tableData = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      page: 1,
      total: 0
    });
    const searchParams = ref({
      belongMarketClassifyId: "",
      year: "",
      versionNo: "",
      subsidyType: "",
      scanDt: "",
      auditType: ""
    });
    // 动态表头模块
    const selectDynamicForm = ref(null);
    const dynamicHeaders = ref([]);
    const oldSelection = ref({});
    const abnormals = ref([
      {
        value: 0,
        label: "业务修改金额的单"
      },
      {
        value: 1,
        label: "已预发未核销但终止的单"
      },
      {
        value: 2,
        label: "预发后180天未核销在途单"
      },
      {
        value: 3,
        label: "门店多次申请且办结的"
      }
    ]);
    const selection = computed(() => {
      return {
        businessOnlineId: searchParams.value.belongMarketClassifyId,
        businessType: searchParams.value.subsidyType,
        year: searchParams.value.year
      };
    });
    const {
      getMainFieldHeadersByFormConfig,
      resetData,
      setSheetHeader
    } = useHeaders(selection);

    async function getTableKeyList() {
      if (
        !(
          selection.value.businessOnlineId &&
          selection.value.businessType &&
          selection.value.year
        )
      ) {
        Message.warning("请先选择事业线+补贴类型+年份");
        return;
      }
      if (
        JSON.stringify(oldSelection.value) != JSON.stringify(selection.value)
      ) {
        let loadingInstance = Loading.service({ fullscreen: true }); //开始
        oldSelection.value = { ...selection.value };
        await resetData();
        dynamicHeaders.value = await getMainFieldHeadersByFormConfig();
        loadingInstance.close(); // 结束
      }
      selectDynamicForm.value.show();
    }
    function handleAbnormal() {
      getTableKeyList();
    }
    function handleSubmit(data) {
      const headers = setSheetHeader(data.selectHeader);
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {},
        type: data.type + 1,
        formTableParam: [
          getFlowCenterParams("dyfo_ad_subsidy_assp_ba", {
            eq: {
              business_year: String(selection.value.year),
              belong_classify_type: selection.value.businessOnlineId,
              business_type_code: selection.value.businessType
            }
          })
        ],
        exportFileName: abnormals.value[data.type].label,
        exportSheets: [
          {
            sheetName: abnormals.value[data.type].label,
            headers
          }
        ]
      };
      let loadingInstance = Loading.service({ fullscreen: true }); //开始
      audit.exportSubsidyException(params).then(res => {
        loadingInstance.close(); // 结束
        downloadFile(res, `${abnormals.value[data.type].label}.xlsx`);
      });
    }
    function handleParams({ noPage }) {
      let params = {
        querys: []
      };
      if (!noPage) {
        params.pageBean = pageParams.value;
        params.pageBean.showTotal = true;
      }
      // 所属事业线为空
      if (!searchParams.value.belongMarketClassifyId) {
        params.querys.push(
          getAsspApiParams(
            "belongMarketClassifyId",
            paramsConfig.value[0].options.map(i => i.value),
            "main",
            "IN",
            "AND"
          )
        );
      }
      paramsConfig.value.map(item => {
        if (searchParams.value[item.key]) {
          if (
            item.key === "scanDt" &&
            searchParams.value[item.key].length > 0
          ) {
            let startDate = moment(searchParams.value[item.key][0]).format(
              "YYYY-MM-DD"
            );
            let endDate = moment(searchParams.value[item.key][1]).format(
              "YYYY-MM-DD"
            );
            params.querys.push(
              getAsspApiParams(
                item.key,
                [startDate, endDate],
                "main",
                "BETWEEN",
                "AND"
              )
            );
          } else {
            params.querys.push(
              getAsspApiParams(
                item.key,
                searchParams.value[item.key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          }
        }
      });
      return params;
    }
    function search() {
      const params = handleParams({ noPage: false });
      loading.value = true;
      audit
        .getAuditReport(params)
        .then(res => {
          tableData.value = res.rows;
          pageParams.value.total = res.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    /**
     *  查看详情
     */
    function viewInfo(row) {
      router.push({
        name: "applyDetail",
        query: {
          instId: row.id
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    }
    function handleClick(type, row) {
      if (type === "abnormal") {
        router.push({
          name: "auditManageAbnormalList",
          params: {
            type: row.auditType,
            classify: row.belongMarketClassifyId,
            year: row.year,
            subsidyType: row.subsidyType
          },
          query: {
            id: row.id
          }
        });
      } else if (type === "remark") {
        AuditManageRemark({ row }).then(res => {
          const params = {
            id: row.id,
            remark: res.remark
          };
          audit.addAuditReportRemark(params).then(res => {
            search();
            this.$message.success("添加备注成功");
          });
        });
      }
    }

    function initCondition() {
      paramsConfig.value[0].options = getSortClassify(classifyList.value);
    }
    function reset() {
      pageParams.value.pageNo = 1;
      search();
    }
    setTimeout(() => {
      initCondition();
      reset();
    }, 500);
    return {
      handleClick,
      handleAbnormal,
      paramsConfig,
      tableHeader,
      tableData,
      pageParams,
      searchParams,
      search,
      abnormals,
      reset,
      handleSubmit,
      selectDynamicForm,
      dynamicHeaders,
      loading
    };
  }
});
</script>
<style lang="scss" scoped>
.detail {
  .tips {
    padding: 10px;
    color: rgb(236, 128, 141);
  }
}
</style>

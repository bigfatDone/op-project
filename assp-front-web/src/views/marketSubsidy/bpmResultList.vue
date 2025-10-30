<template>
  <div v-loading="loading">
    <el-tabs v-model="activeName" type="card" @tab-click="handleTab">
      <el-tab-pane label="商场/门店维度" name="1"></el-tab-pane>
      <el-tab-pane label="样品维度" name="2"></el-tab-pane>
    </el-tabs>
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="reset"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button type="primary" @click="exportList(false)">导出</el-button>
          <el-button
            type="primary"
            v-if="hasPermission('bpm_result_list_all_export')"
            @click="exportList(true)"
            >全量导出</el-button
          >
        </template>
      </search-area>
    </div>
    <div>
      <op-table
        :data="tableData"
        :maxHeight="700"
        v-loading="loading"
        :table-id="'marketSubsidyBpmResultList_' + activeName"
      >
        <op-column
          v-for="(column, index) in tableHeader"
          :key="column.prop + index"
          :type="column.type"
          :width="column.width"
          :label="column.label"
          :template="column.template"
          :tooltip-template="column.tooltipTemplate"
          :header-tooltip="column.headerTooltip"
          :prop="column.prop"
          :fixed="column.fixed"
          :show-tooltip="column.showTooltip"
          :nested="column.nested"
        ></op-column>
        <op-column label="-" width="50" fixed="right" init-displayed-column>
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
  </div>
</template>
<script>
import { defineComponent, ref, watch, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message } from "element-ui";

import SearchArea from "@/components/list/SearchArea.vue";
import { SUBSIDY_TYPE_LIST } from "@/helper/constant";
import { useClassify } from "@/views/marketSubsidy/composables/useClassify";
import { useMergeClassify } from "@/views/marketSubsidy/composables/useMergeClassify";
import Permission from "@/mixins/permission";
import { useBpmResultheader } from "./composables/useBpmResultheader";
import useUserInfo from "@/hooks/useUserInfo";

import subsidyMarketing from "@/api/subsidyMarketing";
import { downloadFile } from "@/helper/tool";
import moment from "moment"; //日期格式化插件

export default defineComponent({
  name: "bpmResultList",
  mixins: [Permission],
  components: {
    SearchArea
  },
  setup() {
    const router = useRouter();
    const route = useRoute();
    const { getSortClassify } = useMergeClassify();
    const { classifyList } = useClassify();
    const {
      shopTableHeader,
      sampleTableHeader,
      setDefaultColumns
    } = useBpmResultheader();
    const { hasAuthority } = useUserInfo();
    const subsidyList = ref([
      {
        label: "广告补贴",
        value: "YXBT_GG"
      },
      {
        label: "装修补贴",
        value: "YXBT_ZX"
      },
      {
        label: "样品补贴",
        value: "YXBT_YP"
      },
      {
        label: "卖场补贴",
        value: "YXBT_MC"
      },
      {
        label: "通用补贴(集团)",
        value: "YXBT_JTTY"
      },
      {
        label: "通用补贴(经销商)",
        value: "YXBT_JXSTY"
      },
      {
        label: "调整补贴",
        value: "YXBT_TZ"
      },
      {
        label: "特批补贴",
        value: "YXBT_TP"
      },
      {
        label: "厨电补贴",
        value: "YXBT_CD"
      },
      {
        label: "特殊样品补贴",
        value: "YXBT_TSYP"
      },
      {
        label: "样品单补贴",
        value: "YXBT_YPD"
      },
      {
        label: "通用(集团)样品单补贴",
        value: "YXBT_JTTY_YPD"
      }
    ]);
    let activeName = ref("1");

    const paramsConfig = ref([
      {
        formType: "select",
        placeholder: "所属事业部",
        key: "belongClassifyType",
        type: "base",
        options: []
      },
      {
        formType: "select",
        placeholder: "补贴类型",
        key: "subsidyType",
        type: "base",
        options: subsidyList.value
      },
      {
        formType: "datetimerange",
        key: "settlementTime",
        startPlaceholder: "BPM支付开始时间",
        endPlaceholder: "BPM支付结束时间",
        type: "base"
      },
      {
        formType: "input",
        key: "materielName",
        placeholder: "费用物料名称模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "materielCode",
        placeholder: "费用物料编码模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "bpmOrderNo",
        placeholder: "输入BPM费用补贴单号精确查询",
        type: "base"
      },
      {
        formType: "input",
        key: "instId",
        placeholder: "输入ASSP流程编号精确查询",
        type: "base"
      },
      {
        formType: "input",
        key: "name",
        placeholder: "输入标题模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "orgName",
        placeholder: "输入商场名称模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "shopName",
        placeholder: "输入门店名称模糊查询",
        type: "base"
      },
      {
        formType: "input",
        key: "k3Name",
        placeholder: "输入K3客户名称模糊查询",
        type: "base"
      }
    ]);
    const searchParams = ref({});
    const loading = ref(false);
    const tableData = ref([]);
    // 搜索逻辑
    const pageParams = ref({
      pageSize: 20,
      pageNo: 1,
      total: 0
    });

    const tableHeader = computed(() => {
      return activeName.value == "1"
        ? shopTableHeader.value
        : sampleTableHeader.value;
    });

    function goBack() {
      this.$router.back();
    }
    function search() {
      if (
        !searchParams.value.belongClassifyType &&
        !hasAuthority("asspAdmin")
      ) {
        Message({
          message: "请选择所属事业部",
          type: "warning"
        });
        return;
      }
      let querys = handleQuerys();
      const params = {
        querys,
        pageBean: {
          pageSize: pageParams.value.pageSize,
          page: pageParams.value.pageNo
        }
      };
      loading.value = true;
      subsidyMarketing
        .pageBpmOrderInfo(params)
        .then(res => {
          tableData.value = res.data.data.rows;
          pageParams.value.total = res.data.data.total;
        })
        .finally(() => {
          loading.value = false;
        });
    }
    function handleQuerys() {
      let querys = [];
      let likes = [
        "materielCode",
        "materielName",
        "name",
        "orgName",
        "shopName",
        "k3Name"
      ];
      Object.keys(searchParams.value).forEach(key => {
        if (searchParams.value[key]) {
          if (key == "settlementTime") {
            if (searchParams.value[key] && searchParams.value[key].length > 0) {
              querys.push({
                property: key,
                value: searchParams.value[key],
                operation: "BETWEEN",
                group: "main",
                relation: "AND"
              });
            }
          } else {
            querys.push({
              property: key,
              value: searchParams.value[key],
              operation: likes.includes(key) ? "LIKE" : "EQUAL",
              group: "main",
              relation: "AND"
            });
          }
        }
      });
      querys.push({
        property: "reportType",
        value: activeName.value,
        operation: "EQUAL",
        group: "main",
        relation: "AND"
      });
      return querys;
    }
    function handleTab(tab) {
      setDefaultColumns("marketSubsidyBpmResultList_" + activeName.value);
      reset();
    }
    function initCondition() {
      paramsConfig.value[0].options = getSortClassify(classifyList.value);
      reset();
    }
    function reset() {
      pageParams.value.pageNo = 1;
      search();
    }
    watch(
      () => classifyList.value,
      val => {
        if (val.length > 1) {
          initCondition();
        }
      }
    );
    const { getColumns } = useBpmResultheader();
    async function exportList(isAll = false) {
      if (
        !searchParams.value.belongClassifyType &&
        !hasAuthority("asspAdmin")
      ) {
        Message({
          message: "请选择所属事业部",
          type: "warning"
        });
        return;
      }
      if (
        isAll &&
        (!searchParams.value.settlementTime ||
          searchParams.value.settlementTime.length == 0)
      ) {
        Message({
          message: "请选择bpm支付时间",
          type: "warning"
        });
        return;
      }
      loading.value = true;
      const params = {
        querys: isAll ? [] : handleQuerys()
      };
      params.exportFileName = "BPM结算明细";
      params.exportSheets = [
        {
          sheetName: "BPM结算明细",
          headers: getColumns("marketSubsidyBpmResultList_" + activeName.value)
        }
      ];
      subsidyMarketing.excelBpmOrderExport(params).then(res => {
        downloadFile(
          res.data,
          `${
            activeName.value == 1 ? "商场门店维度" : "样品维度"
          }BPM结算明细.xlsx`
        );
        loading.value = false;
      });
    }
    return {
      searchParams,
      paramsConfig,
      pageParams,

      tableHeader,
      tableData,
      loading,

      activeName,
      handleTab,

      search,
      reset,
      goBack,
      exportList
    };
  }
});
</script>
<style lang="scss" scoped></style>

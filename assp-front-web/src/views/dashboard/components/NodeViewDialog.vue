<script>
import { inject, ref } from "vue-demi";
import dashboard from "@/api/dashboard";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import { useMergeCategory } from "@/views/marketSubsidy/composables/useMergeClassify";
import dayjs from "dayjs";

export default {
  name: "NodeViewDialog",
  setup() {
    const visible = ref(false);
    const loading = ref(false);
    const close = () => {
      visible.value = false;
    };
    const tableData = ref([]);

    const searchForm = inject("searchForm");
    const chartDom = ref(null);
    // 流程选择模块
    const { selection } = useSystemSelect();
    // 分类合并模块
    selection.value.year = searchForm.year;
    const { modelKeyList } = useMergeCategory(selection);
    // 弹窗显示
    const show = (_chartDom, businessTypeCode) => {
      chartDom.value = _chartDom;
      selection.value.subsidyTypeCode = businessTypeCode;
      // console.log("show dialog _chartDom", _chartDom);
      visible.value = true;
      fetchData();
    };

    // 加载节点数据
    async function fetchData() {
      const applyStartDt =
        dayjs(`${searchForm.year}-${searchForm.startDt}`)
          .startOf("day")
          .valueOf() || "";
      const applyEndDt =
        dayjs(`${searchForm.year}-${searchForm.endDt}`)
          .startOf("day")
          .valueOf() || "";
      const _promiseOptions = [];
      const baseOption = {
        belongClassifyType: selection.value.businessOnlineId,
        subsidyYear: searchForm.year,
        subsidyTypeCode: selection.value.subsidyTypeCode,
        modelKeyList: modelKeyList.value,
        applyStartDt,
        applyEndDt,
        searchType: "ALL"
      };

      chartDom.value.belongClassifyTypeValue.forEach(_belongClassifyType => {
        selection.value.businessOnlineId = _belongClassifyType;
        selection.value.year = searchForm.year;
        const option = {
          ...baseOption,
          modelKeyList: modelKeyList.value,
          belongClassifyType: _belongClassifyType
        };
        console.log(JSON.stringify(option, null, 2));
        _promiseOptions.push(option);
      });
      loading.value = true;
      // 目前接口不支持批量是事业部查询，只能单个查询，Promise all 异步批量查询
      const resList = await Promise.all(
        _promiseOptions.map(_option => dashboard.nodeInfoReport(_option))
      ).finally(() => (loading.value = false));
      if (resList && Array.isArray(resList)) {
        tableData.value = resList.flat() || [];
      }
    }

    return {
      visible,
      loading,
      tableData,
      close,
      show
    };
  }
};
</script>

<template>
  <el-dialog
    title="查看各节点情况"
    :visible.sync="visible"
    width="75%"
    destroy-on-close
    show-close
  >
    <el-table
      v-loading="loading"
      :data="tableData"
      border
      style="width: 100%"
      height="500px"
    >
      <el-table-column
        prop="departmentName"
        label="事业部"
        min-width="200"
      ></el-table-column>
      <el-table-column
        prop="name"
        label="节点名称"
        width="240"
      ></el-table-column>
      <el-table-column
        prop="avgSystemTakesTime"
        label="平均耗时"
        width="200"
        sortable
      ></el-table-column>
      <el-table-column
        prop="avgWorkTakesTime"
        label="平均耗时(工作日)"
        width="200"
        sortable
      ></el-table-column>
      <el-table-column
        prop="standardFinishDay"
        label="标准审核时限(工作日)"
        width="200"
        sortable
      ></el-table-column>
      <el-table-column
        prop="hasRejectCount"
        label="存在驳回次数"
        width="200"
        sortable
      ></el-table-column>
    </el-table>
    <template #footer>
      <!--      <el-button type="primary" plain>按平均耗时倒序</el-button>-->
      <!--      <el-button type="primary" plain>按平均耗时顺序</el-button>-->
      <el-button type="primary" @click="close" plain>关闭</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
::v-deep .el-dialog__footer {
  text-align: right;
}
</style>

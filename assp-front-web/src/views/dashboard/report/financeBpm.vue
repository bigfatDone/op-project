<template>
  <div>
    <el-row :gutter="10">
      <el-select v-model="params.subsidyType" clearable>
        <el-option
          v-for="item of subsidyTypeOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        ></el-option>
      </el-select>
    </el-row>
    <el-row :gutter="10">
      <el-button @click="exportExcel">导出</el-button>
    </el-row>
  </div>
</template>
<script>
import { defineComponent, ref } from "vue-demi";
import { getSheets } from "./headers/subsidy/financeBpm.js";
import { downloadFile } from "@/helper/tool";
import dashboard from "@/api/dashboard";

export default defineComponent({
  name: "FinanceBpm",
  setup() {
    const subsidyTypeOptions = ref([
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
      }
    ]);
    const params = ref({
      subsidyType: "",
      startTime: "",
      endTime: "",
      instId: "",
      subsidyYear: "",
      materielName: ""
    });

    const exportExcel = () => {
      console.log("exportExcel");
      const _params = { ...params.value };
      if (!_params.subsidyType) {
        return;
      }
      const sheets = getSheets(_params.subsidyType);
      _params.exportSheets = sheets;
      _params.exportFileName = subsidyTypeOptions.value.find(
        item => item.value === _params.subsidyType
      ).label;

      dashboard.financeReportExport(_params).then(res => {
        downloadFile(res, `财务信息报表_${_params.exportFileName}.xlsx`);
      });
    };

    return {
      params,
      subsidyTypeOptions,
      exportExcel
    };
  }
});
</script>

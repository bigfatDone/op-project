<template>
  <div class="acticity-list" v-loading="loading">
    <el-form
      class="search-panel"
      :inline="true"
      label-position="right"
      size="small"
    >
      <el-form-item label="">
        <el-select
          style="width:200px"
          :clearable="isInvestmentAdmin"
          placeholder="选择事业线"
          v-model="searchParams.belongMarketClassify"
        >
          <el-option
            v-for="item of belongClassifyList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="">
        <el-select
          style="width:200px"
          placeholder="选择品类"
          v-model="searchParams.category"
          clearable
        >
          <el-option
            v-for="item of categoryList"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="" v-if="isOppein">
        <el-input
          style="width:250px"
          v-model="searchParams.orgNo"
          clearable
          placeholder="输入组织编码精确搜索"
        ></el-input>
      </el-form-item>
      <el-form-item label="">
        <el-date-picker
          v-model="searchParams.month"
          type="monthrange"
          range-separator="至"
          start-placeholder="开始月份"
          end-placeholder="结束月份"
          value-format="yyyyMM"
          :picker-options="pickerOptions"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="">
        <el-button type="primary" @click="search()">搜索</el-button>
        <el-button type="primary" @click="exportInfoList">导出</el-button>
        <el-button type="primary" @click="applyPermission" v-if="isMarketAdmin"
          >申请</el-button
        >
      </el-form-item>
    </el-form>
    <div>
      <template>
        <op-table :data="tableData">
          <op-column
            v-for="column in tableHeader"
            :key="column.prop"
            :type="column.type"
            :width="column.width || 150"
            :label="column.label"
            :template="column.template"
            :tooltip-template="column.tooltipTemplate"
            :prop="column.prop"
            :fixed="column.fixed"
            :show-tooltip="column.showTooltip"
          >
          </op-column>
        </op-table>
      </template>

      <el-pagination
        @size-change="search()"
        @current-change="search(1)"
        :current-page.sync="pageParams.pageNo"
        :page-sizes="[20, 50, 100, 200, 300]"
        :page-size.sync="pageParams.pageSize"
        :total="pageParams.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed, watch, h, onMounted } from "vue-demi";
import { Message, Loading } from "element-ui";
import customerData from "@/api/customerData";

import { downloadFile } from "@/helper/tool";
import { useRouter, useRoute } from "@/hooks/useVueApi";

import { customerDataTable } from "./composables/customerDataTableOld.js";
import { useClassify } from "./composables/useClassify";
import categoryList from "./composables/categoryList";
import moment from "moment";
import ucApi from "@/api/uc";

export default defineComponent({
  setup() {
    const adminList = ["asspAdmin", "KQDCMXYW"];
    const commonUser = ["KQDCMM"];
    const { tableHeader } = customerDataTable();
    const {
      belongClassifyList,
      hasInvestmentAdmin,
      isOppein,
      orgNo
    } = useClassify(adminList, commonUser, true);
    const isMarketAdmin = ref(false);
    const router = useRouter();
    const searchParams = ref({
      belongMarketClassify: "",
      category: "",
      month: [],
      orgNo: ""
    });
    const isInvestmentAdmin = hasInvestmentAdmin();
    watch(
      () => belongClassifyList.value,
      val => {
        if (belongClassifyList.value.length > 0 && !isInvestmentAdmin) {
          searchParams.value.belongMarketClassify =
            belongClassifyList.value[0].value;
          search();
        }
      }
    );

    const pageParams = ref({
      pageNo: 1,
      pageSize: 20,
      total: 0
    });

    // 搜索
    const loading = ref(false);
    const tableData = ref([]);

    async function handleParams(config = {}) {
      if (!isInvestmentAdmin && belongClassifyList.value.length == 0) {
        Message.warning("没有数据权限，请联系管理员！");
        return;
      }
      let params = {};
      ["category", "belongMarketClassify", "orgNo"].forEach(key => {
        if (searchParams.value[key]) {
          params[key] = searchParams.value[key];
        }
      });
      if (searchParams.value.month && searchParams.value.month.length) {
        params.statYearMouthStart = searchParams.value.month[0];
        params.statYearMouthEnd = searchParams.value.month[1];
      } else {
        const current = new Date();
        const currentYear = current.getFullYear();
        const currentMonth = current.getMonth() + 1;
        params.statYearMouthStart = currentYear + "01";
        params.statYearMouthEnd =
          currentYear + (currentMonth < 10 ? "0" + currentMonth : currentMonth);
      }
      if (!config.noPage) {
        params.pageSize = pageParams.value.pageSize;
        params.pageNo = pageParams.value.pageNo;
      }
      if (!isOppein) {
        params.orgNo = orgNo.value;
      }
      return params;
    }

    // 搜索
    async function search(notSetPageNo) {
      if (!notSetPageNo) {
        pageParams.value.pageNo = 1;
      }
      const params = await handleParams();
      if (!params) return;
      loading.value = true;
      const res = await customerData.pageFindByCriteria(params);
      loading.value = false;
      if (res.status == 200 && res.data.status) {
        tableData.value = formatSearchData(res.data.data.records);
        pageParams.value.total = res.data.data.total;
      }
    }
    function formatSearchData(list) {
      list.forEach(item => {
        item.productInfo = JSON.parse(item.productInfo);
        item.surveyData = JSON.parse(item.surveyData);
      });
      return list;
    }
    async function exportInfoList() {
      const params = await handleParams({
        noPage: true
      });
      if (!params) return;
      if (!searchParams.value.category) {
        Message.error("品类不能为空");
        return;
      }
      const loading = Loading.service({
        lock: true,
        text: "正在导出客情调查数据",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      customerData
        .exportDataKq(params)
        .then(res => {
          downloadFile(
            res.data,
            `客情调查数据${moment(new Date().getTime()).format(
              "YYYY-MM-DD HH:mm:ss"
            )}.xlsx`
          );
        })
        .finally(() => {
          loading.close();
        });
    }
    const pickerOptions = {
      disabledDate: time => {
        const current = new Date();
        const currentYear = current.getFullYear();
        const currentMonth = current.getMonth(); // 月份从1开始
        const date = new Date(time);
        const year = date.getFullYear();
        const month = date.getMonth();
        // 禁用所有超过当前时间的月份
        return year !== currentYear || month > currentMonth;
      }
    };
    const applyPermission = () => {
      router.push("/flowStart?flowKey=SQCZKKQSJMXLC&type=customerData");
    };

    onMounted(async () => {
      if (isInvestmentAdmin) search();
      else if (belongClassifyList.value.length > 0) {
        searchParams.value.belongMarketClassify =
          belongClassifyList.value[0].value;
        search();
      }
      if (!isOppein) {
        ucApi.getCurrentUser({ platformType: "MTDS" }).then(res => {
          if (res.data.status) {
            res.data.roleList.some(item => {
              if (item.code === "商场系统管理员") {
                isMarketAdmin.value = true;
              }
            });
          }
        });
      }
    });

    return {
      loading,
      belongClassifyList,
      categoryList,
      searchParams,
      pageParams,
      tableHeader,
      tableData,
      search,
      exportInfoList,
      isInvestmentAdmin,
      pickerOptions,
      applyPermission,
      isOppein,
      isMarketAdmin
    };
  }
});
</script>

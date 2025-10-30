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
      <el-form-item label="">
        <el-date-picker
          v-model="searchParams.installAnswerTime"
          type="datetimerange"
          value-format="yyyy-MM-dd HH:mm:ss"
          range-separator="至"
          start-placeholder="答卷时间(安装)开始"
          end-placeholder="结束"
          :picker-options="pickerOptions"
          clearable
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="">
        <el-date-picker
          v-model="searchParams.useAnswerTime"
          type="datetimerange"
          value-format="yyyy-MM-dd HH:mm:ss"
          range-separator="至"
          start-placeholder="答卷时间(使用)开始"
          end-placeholder="结束"
          :picker-options="pickerOptions"
          clearable
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item label="">
        <el-input
          placeholder="请输入客户姓名"
          v-model="searchParams.customerName"
          style="width: 250px"
          clearable
        >
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          placeholder="请输入主合同号"
          v-model="searchParams.mainContractNo"
          style="width: 250px"
          clearable
        >
        </el-input>
      </el-form-item>
      <el-form-item v-if="isOppein">
        <el-input
          placeholder="请输入商场名称"
          v-model="searchParams.orgName"
          style="width: 250px"
          clearable
        >
        </el-input>
      </el-form-item>
      <el-form-item label="" v-if="isOppein">
        <el-input
          style="width:250px"
          v-model="searchParams.orgNo"
          clearable
          placeholder="输入组织编码精确搜索"
        ></el-input>
      </el-form-item>
      <el-form-item label="消费者整体服务满意度 大于等于">
        <el-input
          placeholder="请输入数字"
          v-model="searchParams.consumerServiceScoreStart"
          maxlength="2"
          oninput="value=value.replace(/[^0-9]/g,'')"
          style="width: 120px"
          clearable
        >
        </el-input>
      </el-form-item>
      <el-form-item label="消费者整体服务满意度 小于等于">
        <el-input
          placeholder="请输入数字"
          v-model="searchParams.consumerServiceScoreEnd"
          maxlength="2"
          oninput="value=value.replace(/[^0-9]/g,'')"
          style="width: 120px"
          clearable
        >
        </el-input>
      </el-form-item>
      <el-form-item label="">
        <el-date-picker
          v-model="searchParams.statYearMouth"
          type="monthrange"
          value-format="yyyyMM"
          range-separator="至"
          start-placeholder="统计年月开始"
          end-placeholder="统计年月结束"
          :picker-options="pickerOptions"
          clearable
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
    <div style="margin-top: 10px;">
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
            <template slot-scope="scope">
              <span v-if="column.type === 'time'">{{
                scope.row[column.prop] | dataFormat("YYYY-MM-DD HH:mm:ss")
              }}</span>
              <span v-else>{{ scope.row[column.prop] }}</span>
            </template>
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
import { useRouter, useRoute } from "@/hooks/useVueApi";

import { downloadFile } from "@/helper/tool";

import { customerDataTable } from "./composables/customerDataTable.js";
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
    const route = useRoute();
    const searchParams = ref({
      belongMarketClassify: "",
      category: "",
      installAnswerTime: [],
      useAnswerTime: [],
      statYearMouth: [],
      customerName: "",
      mainContractNo: "",
      orgName: "",
      orgNo: "",
      consumerServiceScoreStart: "",
      consumerServiceScoreEnd: ""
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

    const setParamsTime = (timeName, params) => {
      const startTime = timeName + "Start";
      const endTime = timeName + "End";
      if (searchParams.value[timeName] && searchParams.value[timeName].length) {
        params[startTime] = searchParams.value[timeName][0];
        params[endTime] = searchParams.value[timeName][1];
        // } else {
        //   const current = new Date();
        //   const currentYear = current.getFullYear();
        //   const currentMonth = current.getMonth() + 1;
        //   params[startTime] = currentYear + "01";
        //   params[endTime] =
        //     currentYear + (currentMonth < 10 ? "0" + currentMonth : currentMonth);
      }
    };
    async function handleParams(config = {}) {
      if (!isInvestmentAdmin && belongClassifyList.value.length == 0) {
        Message.warning("没有数据权限，请联系管理员！");
        return;
      }
      let params = {};
      for (let key in searchParams.value) {
        if (
          ["installAnswerTime", "useAnswerTime", "statYearMouth"].includes(key)
        ) {
          setParamsTime(key, params);
        } else if (searchParams.value[key]) {
          params[key] = searchParams.value[key];
        }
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
      const res = await customerData.aggrePageFindByCriteria(params);
      loading.value = false;
      if (res.status == 200 && res.data.status) {
        tableData.value = res.data.data.records;
        pageParams.value.total = res.data.data.total;
      }
    }
    // function formatSearchData(list) {
    //   list.forEach(item => {
    //     item.productInfo = JSON.parse(item.productInfo);
    //     item.surveyData = JSON.parse(item.surveyData);
    //   });
    //   return list;
    // }
    async function exportInfoList() {
      const params = await handleParams({
        noPage: true
      });
      if (!params) return;
      const loading = Loading.service({
        lock: true,
        text: "正在导出客情调查数据",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      customerData
        .aggreExportData(params)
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
      applyPermission,
      isInvestmentAdmin,
      pickerOptions,
      isOppein,
      isMarketAdmin
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep .el-form-item--small.el-form-item {
  margin-bottom: 0;
}
</style>

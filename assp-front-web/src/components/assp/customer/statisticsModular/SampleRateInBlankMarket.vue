<template>
  <el-container style="margin: 0 auto;">
    <el-header ref="searchPanel" height="60px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item label="所属事业部">
          <ht-select
            v-model="queryCategory"
            :options="categoryList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'key', value: 'name' }"
            style="display: inline-block;"
            @change="search"
          ></ht-select>
        </el-form-item>
        <el-button
          v-if="hasPermission('StatisticalAnalysisExport')"
          size="small"
          icon="el-icon-right"
          type="primary"
          @click="exportExcel"
          style="float: right"
          >导出报表
        </el-button>
      </el-form>
    </el-header>
    <el-main>
      <el-table
        :data="data"
        stripe
        :max-height="maxHeight"
        border
        style="width: 100%"
        v-loading.fullscreen.lock="loading"
      >
        <af-table-column prop="category" label="品类">
          <template>
            {{ queryCategory | format(showCategoryList) }}
          </template>
        </af-table-column>
        <af-table-column
          label="空白加盟审批总数量"
          prop="successCount"
        ></af-table-column>
        <af-table-column label="空白下样总数量" prop="sum_"></af-table-column>
        <af-table-column label="成交率" prop="investmentCommissioner">
          <template v-slot="{ row }">
            {{ (row.successCount / row.sum_) | toPercent }}
          </template>
        </af-table-column>
      </el-table>
    </el-main>
  </el-container>
</template>

<script>
import req from "@/request.js";
import utils from "@/utils.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import CurrentUser from "@/currentUser.js";
import Permission from "@/mixins/permission.js";
export default {
  name: "SampleRateInBlankMarket",
  mixins: [Permission],
  data() {
    return {
      queryCategory: "",
      loading: false,
      data: [],
      categoryList: [],
      showCategoryList: [],
      permission: "w",
      maxHeight: 400
    };
  },
  components: {},
  created() {
    let isAsspInvestmentMarketClassify = CurrentUser.isAsspInvestmentMarketClassify();

    const user = sessionStorage.getItem("currentUser");
    const iUser = JSON.parse(user);
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      let categoryList = res["categoryKey"];
      let obj = CurrentUser.getCategoryList(categoryList, false);
      this.categoryList = obj.categoryList;
      this.showCategoryList = obj.categoryList;
      this.queryCategory = this.categoryList[0].key;
      this.search();
    });

    this.initHeight();
  },
  methods: {
    search() {
      if (this.categoryList == undefined || this.categoryList.length == 0) {
        return;
      }
      this.loading = true;
      let querys = [];
      querys.push({
        property: "IS_DEL_",
        value: "0",
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
      querys.push({
        property: "investment_type_",
        value: "1",
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
      if (this.queryCategory) {
        querys.push({
          property: "distribution_category_",
          value: this.queryCategory,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      let pageBean = { querys: querys };
      if (this.queryDate) {
        pageBean.params = { queryDate: this.queryDate };
      }
      req
        .post(
          "${portal}/assp-investment/opCustomerManagement/v1/countTurnoverRate",
          pageBean
        )
        .then(response => {
          this.data = response.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    initHeight() {
      setTimeout(() => {
        if (window.innerHeight) {
          this.maxHeight = window.innerHeight;
        } else if (document.body && document.body.clientHeight) {
          this.maxHeight = document.body.clientHeight;
        }
        this.maxHeight = this.maxHeight - (window !== top ? 125 : 250);
      });
    },
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出数据请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let tHeader = ["品类", "空白加盟审批总数量", "空白下样总数量", "成交率"];
      let obj = this.categoryList.find(item => item.key == this.queryCategory);
      let value = obj.name;
      let filterVal = [
        { value: value },
        { key: "sum_" },
        { key: "successCount" },
        {
          key1: "sum_",
          key2: "successCount",
          format: function(key1, key2) {
            let value = key2 / key1;
            if (isNaN(value)) {
              return "0.0%";
            }
            return utils.toPercent(value);
          }
        }
      ];
      let title = "空白市场下降率";
      const data = this.formatJson(filterVal, this.data);
      export_json_to_excel(tHeader, data, title);
      loading.close();
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.value) {
            return j.value;
          } else if (j.format) {
            return j.format(v[j.key1], v[j.key2]);
          } else {
            return v[j.key];
          }
        })
      );
    }
  },
  filters: {
    format(value, list) {
      let resultLabel = [];
      if (value) {
        let dictKeys = value.split(",");
        dictKeys.forEach(val => {
          var item = list.find(v => {
            return v.key == val;
          });
          if (item) {
            resultLabel.push(item.name);
          }
        });
      }
      return resultLabel.join(",");
    },
    toPercent(value) {
      if (isNaN(value)) {
        return "0.0%";
      }
      return utils.toPercent(value);
    }
  }
};
</script>

<style scoped></style>

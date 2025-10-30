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
        >
          导出报表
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
            {{ queryCategory | format(categoryList) }}
          </template>
        </af-table-column>
        <af-table-column prop="category" label="目前经营品类">
          <template v-slot="{ row }">
            {{ row.key | format(currentBusinessCategoryList) }}
          </template>
        </af-table-column>
        <af-table-column
          label="目前经营品类数量"
          prop="value"
        ></af-table-column>
        <af-table-column label="经营品类总数量" prop="count"></af-table-column>
        <af-table-column label="目前经营品类占比">
          <template v-slot="{ row }">
            {{ (row.value / row.count) | toPercent }}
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
  name: "ProportionOfBusinessCategory",
  mixins: [Permission],
  data() {
    return {
      queryCategory: "",
      queryDate: "",
      loading: false,
      data: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      categoryList: [],
      showCategoryList: [],
      currentBusinessCategoryList: [],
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
      this.currentBusinessCategoryList = res["currentBusinessCategoryKey"];
      let categoryList = res["categoryKey"];
      let obj = CurrentUser.getCategoryList(categoryList, false);
      this.categoryList = obj.categoryList;
      this.showCategoryList = obj.showCategoryList;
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
      req
        .get(
          "${portal}/assp-investment/opCustomerManagement/v1/countProportionOfBusinessCategory?category=" +
            this.queryCategory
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
      let this_ = this;
      const loading = this.$loading({
        lock: true,
        text: "正在导出数据请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let tHeader = [
        "品类",
        "目前经营品类",
        "目前经营品类数量",
        "经营品类总数量",
        "目前经营品类占比"
      ];
      let obj = this.categoryList.find(item => item.key == this.queryCategory);
      let value = obj.name;
      let filterVal = [
        { value: value },
        {
          key: "key",
          getKey: function(key) {
            let obj = this_.currentBusinessCategoryList.find(
              item => item.key == key
            );
            if (obj) {
              return obj.name;
            } else {
              return "";
            }
          }
        },
        { key: "value" },
        { key: "count" },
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
      let title = "经营品类占比";
      const data = this.formatJson(filterVal, this.data);
      export_json_to_excel(tHeader, data, title);
      loading.close();
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.value) {
            return j.value;
          } else if (j.getKey) {
            return j.getKey(v[j.key]);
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

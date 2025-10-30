<template>
  <el-container style="margin: 0 auto;">
    <el-header ref="searchPanel" height="60px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item label="所属事业线">
          <ht-select
            v-model="queryCategory"
            :options="categoryList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'key', value: 'name' }"
            style="display: inline-block;"
            @change="search"
            :permission="permission"
          ></ht-select>
        </el-form-item>
        <el-form-item label="招商月份">
          <el-date-picker
            v-model="queryDate"
            format="yyyy-MM"
            value-format="yyyy-MM-DD HH:mm:ss"
            type="month"
          ></el-date-picker>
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

        <el-table-column label="申请月份" width="160">
          <template>
            <span v-if="queryDate">
              {{ queryDate | dataFormat("YYYY-MM") }}
            </span>
            <span v-else>全部</span>
          </template>
        </el-table-column>

        <af-table-column label="申请客户总数" prop="sum_"></af-table-column>
        <af-table-column label="申请渠道">
          <template v-slot="{ row }">
            {{ row.channel_ | format(channelList) }}
          </template>
        </af-table-column>
        <af-table-column
          label="渠道申请数"
          prop="successCount"
        ></af-table-column>
        <af-table-column label="申请渠道占比">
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
  name: "ChannelSourceAnalysis",
  mixins: [Permission],
  data() {
    return {
      queryCategory: "",
      queryDate: "",
      loading: false,
      data: [],
      categoryList: [],
      showCategoryList: [],
      channelList: [],
      permission: "w",
      maxHeight: 400
    };
  },
  components: {},
  watch: {
    queryDate: function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.search();
      }
    }
  },
  created() {
    const user = sessionStorage.getItem("currentUser");
    const iUser = JSON.parse(user);
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.channelList = res["channelKey"];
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
          "${portal}/assp-investment/opCustomerManagement/v1/countChannelSourceAnalysis",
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
      let this_ = this;
      const loading = this.$loading({
        lock: true,
        text: "正在导出数据请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let tHeader = [
        "品类",
        "申请客户总数",
        "申请渠道",
        "渠道申请数",
        "申请渠道占比"
      ];
      let obj = this.categoryList.find(item => item.key == this.queryCategory);
      let value = obj.name;
      //{{row.channel_ | format(channelList)}}

      let filterVal = [
        { value: value },
        { key: "sum_" },
        {
          key: "channel_",
          format: function(key) {
            let obj = this_.channelList.find(item => item.key == key);
            if (obj) {
              return obj.name;
            }
            return "";
          }
        },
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
      let title = "渠道来源分析";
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
            if (j.key) {
              return j.format(v[j.key]);
            } else if (j.key1 && j.key2) {
              return j.format(v[j.key1], v[j.key2]);
            }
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

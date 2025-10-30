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
            style="display: inline-block;width: 150px;"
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

        <el-form-item label="投资城市">
          <ht-select
            v-model="queryProvinceCode"
            :options="provinceList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'code', value: 'name' }"
            style="display: inline-block;width: 150px;"
          ></ht-select>
        </el-form-item>
        <el-form-item label="招商类型">
          <ht-select
            v-model="queryInvestmentType"
            :options="investmentTypeList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'key', value: 'name' }"
            style="display: inline-block;width: 150px;"
          ></ht-select>
        </el-form-item>
        <el-form-item label="来源渠道">
          <ht-select
            v-model="queryChannel"
            :options="channelList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'key', value: 'name' }"
            style="display: inline-block;width: 150px;"
          ></ht-select>
        </el-form-item>

        <el-form-item>
          <el-input
            size="small"
            style="width:215px"
            clearable
            placeholder="招商人员姓名"
            prefix-icon="el-icon-search"
            v-model="queryStr"
          ></el-input>
          <el-button
            style="margin-left: 20px"
            size="small"
            icon="el-icon-search"
            type="primary"
            @click="search()"
            >搜索
          </el-button>
          <el-button
            v-if="hasPermission('StatisticalAnalysisExport')"
            size="small"
            icon="el-icon-right"
            type="primary"
            @click="exportExcel"
            >导出报表
          </el-button>
        </el-form-item>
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
        <!--				<af-table-column prop="category" label="品类" v-show="queryCategory">
					<template v-slot="{row}">
						{{queryCategory | format(categoryList)}}
					</template>
				</af-table-column>
				<el-table-column   label="招商月份" width="160" v-show="queryDate">
					<template v-slot="{row}">
						{{queryDate | dataFormat('YYYY-MM')}}
					</template>
				</el-table-column>
				<af-table-column   label="省份"  prop="investmentProvince" />
				<af-table-column   label="招商类型">
					<template v-slot="{row}">
						{{row.investmentType | format(investmentTypeList)}}
					</template>
				</af-table-column>
				<af-table-column prop="channel" label="来源渠道">
					<template v-slot="{row}">
						{{row.channel | format(channelList)}}
					</template>
				</af-table-column>
				<af-table-column   label="招商专员"  prop="investmentCommissioner" />-->
        <af-table-column label="意向客户总数量" prop="sum_" />
        <af-table-column label="已加盟客户数量" prop="successCount" />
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
  name: "CustomerTurnoverRate",
  mixins: [Permission],
  data() {
    return {
      queryCategory: "",
      queryDate: "",
      queryStr: "",
      queryProvinceCode: "",
      queryInvestmentType: "",
      queryChannel: "",
      loading: false,
      data: [],
      provinceList: [],
      categoryList: [],
      showCategoryList: [],
      investmentTypeList: [],
      followUpStatusList: [],
      channelList: [],
      permission: "w",
      maxHeight: 400
    };
  },
  components: {},
  created() {
    let isAsspInvestmentMarketClassify = CurrentUser.isAsspInvestmentMarketClassify();

    const user = sessionStorage.getItem("currentUser");
    const iUser = JSON.parse(user);
    this.$store.dispatch("ucenterDic/actionLoadProvince").then(res => {
      this.provinceList = res;
    });
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.investmentTypeList = res["investmentType"];
      this.followUpStatusList = res["followUpStatus"];
      this.channelList = res["channelKey"];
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
    getQuerys() {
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
      if (this.queryProvinceCode) {
        querys.push({
          property: "investment_province_code_",
          value: this.queryProvinceCode,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryInvestmentType) {
        querys.push({
          property: "investment_type_",
          value: this.queryInvestmentType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "full_name_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      if (this.queryChannel) {
        querys.push({
          property: "channel_",
          value: this.queryChannel,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      return querys;
    },
    search() {
      if (this.categoryList == undefined || this.categoryList.length == 0) {
        return;
      }
      this.loading = true;
      let pageBean = { querys: this.getQuerys() };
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
      let tHeader = ["意向客户数量", "已加盟客户数量", "成交率"];
      let filterVal = [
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
      let title = "客户成交量分析";
      const data = this.formatJson(filterVal, this.data);
      export_json_to_excel(tHeader, data, title);
      loading.close();
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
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

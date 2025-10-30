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
            style="display: inline-block;"
            clearable
          ></ht-select>
        </el-form-item>

        <el-form-item label="招商类型">
          <ht-select
            v-model="queryInvestmentType"
            :options="investmentTypeList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'key', value: 'name' }"
            style="display: inline-block;"
            clearable
          ></ht-select>
        </el-form-item>

        <el-form-item>
          <el-input
            size="small"
            style="width:215px"
            clearable
            placeholder="姓名/手机号"
            prefix-icon="el-icon-search"
            v-model="queryStr"
          ></el-input>
          <el-button
            style="margin-left: 20px"
            size="small"
            icon="el-icon-search"
            type="primary"
            @click="search(true)"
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
        <el-table-column
          type="index"
          sortable
          width="50"
          label="序号"
        ></el-table-column>
        <el-table-column label="招商月份" width="160">
          <template v-slot="{ row }">
            {{ row.successfulDateOfJoin | dataFormat("YYYY-MM") }}
          </template>
        </el-table-column>
        <af-table-column label="省份" prop="investmentProvince" />
        <af-table-column label="城市" prop="investmentCity" />
        <af-table-column label="县级" prop="investmentCountyLevel" />
        <af-table-column label="详细地址" prop="contactAddress" />
        <af-table-column label="市场级别" prop="marketLevel" />
        <af-table-column label="招商类型">
          <template v-slot="{ row }">
            {{ row.investmentType | format(investmentTypeList) }}
          </template>
        </af-table-column>
        <af-table-column label="意向加盟人姓名" prop="fullName" />
        <af-table-column label="联系方式" prop="phone" />
        <af-table-column label="身份证号码" prop="idCardNo" />
        <af-table-column label="目前经营品类">
          <template v-slot="{ row }">
            <span
              >{{
                row.currentBusinessCategory
                  | format(currentBusinessCategoryList)
              }}
              &nbsp;&nbsp;</span
            >
          </template>
        </af-table-column>

        <af-table-column label="所属品类" width="150">
          <template v-slot="{ row }">
            {{ row.distributionCategory | format(showCategoryList) }}
          </template>
        </af-table-column>

        <af-table-column label="工作/经商经历" prop="company"></af-table-column>
        <af-table-column prop="followUpStatus" label="跟进状态">
          <template v-slot="{ row }">
            {{ row.followUpStatus | format(followUpStatusList) }}
          </template>
        </af-table-column>
        <af-table-column label="加盟申请日期">
          <template v-slot="{ row }">
            {{ row.createTime | dataFormat("YYYY-MM-DD") }}
          </template>
        </af-table-column>
        <af-table-column label="加盟成功日期">
          <template v-slot="{ row }">
            {{ row.successfulDateOfJoin | dataFormat("YYYY-MM-DD") }}
          </template>
        </af-table-column>
        <af-table-column label="客户资质" prop="customerQualification" />
        <af-table-column prop="channel" label="来源渠道">
          <template v-slot="{ row }">
            {{ row.channel | format(channelList) }}
          </template>
        </af-table-column>
        <af-table-column label="招商专员" prop="investmentCommissioner" />
      </el-table>
    </el-main>
    <el-footer height="45px">
      <el-row type="flex" justify="end">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 30, 40]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="pagination.total"
        >
        </el-pagination>
      </el-row>
    </el-footer>
  </el-container>
</template>

<script>
import req from "@/request.js";
import CurrentUser from "@/currentUser.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import moment from "moment";
import Permission from "@/mixins/permission.js";
export default {
  name: "CustomerInformation",
  mixins: [Permission],
  data() {
    return {
      queryCategory: "",
      queryDate: "",
      queryStr: "",
      queryProvinceCode: "",
      queryInvestmentType: "",
      loading: false,
      data: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      provinceList: [],
      categoryList: [],
      showCategoryList: [],
      investmentTypeList: [],
      followUpStatusList: [],
      currentBusinessCategoryList: [],
      channelList: [],
      distributionCategory: [],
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
      this.currentBusinessCategoryList = res["currentBusinessCategoryKey"];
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
      let isClassifyManager = CurrentUser.isMarketClassifyManager();
      if (!isClassifyManager) {
        querys.push({
          property: "IS_DEL_",
          value: "0",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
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
        querys.push({
          property: "phone_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }

      return querys;
    },
    search(resetPage) {
      if (this.categoryList == undefined || this.categoryList.length == 0) {
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      if (this.queryDate) {
        pageBean.params = { queryDate: this.queryDate };
      }
      this.loading = true;
      req
        .post(
          "${portal}/assp-investment/opCustomerManagement/v1/getList",
          pageBean
        )
        .then(response => {
          this.data = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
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
      let pageBean = { pageBean: null };
      pageBean.querys = this.getQuerys();
      if (this.queryDate) {
        pageBean.params = { queryDate: this.queryDate };
      }
      req
        .post(
          "${portal}/assp-investment/opCustomerManagement/v1/getList",
          pageBean
        )
        .then(response => {
          if (response.data.rows.length > 0) {
            this.export2Excel(response.data.rows);
          } else {
            this.$message.warning("改统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getName(list, value) {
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
    export2Excel(exportList) {
      let this_ = this;
      let tHeader = [
        "招商月份",
        "省份",
        "城市",
        "县级",
        "详细地址",
        "市场级别",
        "招商类型",
        "意向加盟人姓名",
        "联系方式",
        "身份证号码",
        "目前经营品类",
        "所属品类",
        "工作/经商经历",
        "根据状态",
        "加盟申请日期",
        "加盟成功日期",
        "客户资质",
        "来源渠道",
        "招商专员"
      ];
      let filterVal = [
        {
          key: "successfulDateOfJoin",
          format: function(key) {
            return moment(key).format("YYYY-MM");
          }
        },
        { key: "investmentProvince" },
        { key: "investmentCity" },
        { key: "investmentCountyLevel" },
        { key: "contactAddress" },
        { key: "marketLevel" },
        {
          key: "investmentType",
          format: function(key) {
            return this_.getName(this_.investmentTypeList, key);
          }
        },
        { key: "fullName" },
        { key: "phone" },
        { key: "idCardNo" },
        {
          key: "currentBusinessCategory",
          format: function(key) {
            return this_.getName(this_.currentBusinessCategoryList, key);
          }
        },
        {
          key: "distributionCategory",
          format: function(key) {
            return this_.getName(this_.categoryList, key);
          }
        },
        { key: "company" },
        {
          key: "followUpStatus",
          format: function(key) {
            return this_.getName(this_.followUpStatusList, key);
          }
        },
        {
          key: "createTime",
          format: function(key) {
            return moment(key).format("YYYY-MM-DD");
          }
        },
        {
          key: "successfulDateOfJoin",
          format: function(key) {
            return moment(key).format("YYYY-MM-DD");
          }
        },
        { key: "customerQualification" },
        {
          key: "channel",
          format: function(key) {
            return this_.getName(this_.channelList, key);
          }
        },
        { key: "investmentCommissioner" }
      ];
      let title = "客户统计信息汇总表";
      const data = this.formatJson(filterVal, exportList);
      export_json_to_excel(tHeader, data, title);
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.format) {
            return j.format(v[j.key]);
          } else {
            return v[j.key];
          }
        })
      );
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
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
    }
  }
};
</script>

<style scoped></style>

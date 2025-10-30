<template>
  <el-container style="margin: 0 auto;">
    <el-header ref="searchPanel" height="60px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item label="省份" label-width="60px;">
          <ht-select
            v-model="queryInvestmentProvinceCode"
            :options="provinceList"
            placeholder="全部"
            :filterable="true"
            :props="{ key: 'code', value: 'name' }"
            style="display: inline-block;"
            @change="selectChange"
          ></ht-select>
        </el-form-item>
        <el-form-item label="城市" label-width="60px;">
          <ht-select
            v-model="queryInvestmentCityCode"
            :options="cityList"
            style="display: inline-block;"
            :props="{ key: 'code', value: 'name' }"
            placeholder="全部"
            :filterable="true"
          ></ht-select>
        </el-form-item>
        <el-form-item label="跟进状态" label-width="80px;">
          <HtSelectDic
            v-model="queryFollowUpStatus"
            dickey="followUpStatus"
            placeholder="全部"
            style="display: inline-block;"
          />
        </el-form-item>
        <el-form-item label-width="0px">
          <el-checkbox v-model="queryNotNull">招商专员为空</el-checkbox>
        </el-form-item>
        <el-form-item>
          <el-input
            size="small"
            style="width:215px"
            clearable
            placeholder="客户\招商专员姓名或手机号"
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
          <template v-if="distributionCategory.length > 0">
            <el-button
              v-if="hasPermission('CRMListAdd')"
              size="small"
              icon="el-icon-plus"
              type="primary"
              @click="addCRM('')"
              >新增
            </el-button>
            <el-button
              v-if="hasPermission('CRMListDownload')"
              size="small"
              icon="el-icon-download"
              type="primary"
              @click="downloadExcel"
              >下载模板
            </el-button>
            <el-button
              v-if="hasPermission('CRMListImport')"
              size="small"
              icon="el-icon-back"
              type="primary"
              @click="importExcel"
              >导入
            </el-button>
          </template>
          <el-button
            v-if="hasPermission('CRMListExport')"
            size="small"
            icon="el-icon-right"
            type="primary"
            @click="exportExcel"
            >导出
          </el-button>
          <input
            type="file"
            accept="xlsx/xls"
            name="file"
            v-show="false"
            ref="fileToUpload"
            @change="fileSelected"
          />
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
        <af-table-column prop="fullName" label="姓名"></af-table-column>
        <af-table-column prop="phone" label="联系手机"></af-table-column>
        <af-table-column prop="investmentType" label="招商类型">
          <template v-slot="{ row }">
            {{ row.investmentType | format(investmentTypeList) }}
          </template>
        </af-table-column>
        <af-table-column
          prop="investmentCommissioner"
          label="招商专员"
        ></af-table-column>
        <af-table-column prop="followUpStatus" label="跟进状态">
          <template v-slot="{ row }">
            {{ row.followUpStatus | format(followUpStatusList) }}
          </template>
        </af-table-column>
        <af-table-column prop="nextFollowUpDate" label="下次跟进日期">
          <template v-slot="{ row }">
            {{ row.nextFollowUpDate | dataFormat("YYYY-MM-DD") }}
          </template>
        </af-table-column>
        <af-table-column
          prop="investmentProvince"
          label="欲投资省份"
        ></af-table-column>
        <af-table-column
          prop="investmentCity"
          label="欲投资城市"
        ></af-table-column>
        <af-table-column prop="marketLevel" label="市场级别"></af-table-column>
        <af-table-column prop="category" label="欲投资品类">
          <template v-slot="{ row }">
            {{ row.distributionCategory | format(categoryList) }}
          </template>
        </af-table-column>
        <af-table-column prop="type" label="录入类型">
          <template v-slot="{ row }">
            {{ row.type | format(typeList) }}
          </template>
        </af-table-column>
        <af-table-column prop="channel" label="来源渠道">
          <template v-slot="{ row }">
            {{ row.channel | format(channelList) }}
          </template>
        </af-table-column>
        <el-table-column prop="createTime" label="创建时间" width="200">
          <template v-slot="{ row }">
            {{ row.createTime | dataFormat("YYYY-MM-DD HH:mm") }}
          </template>
        </el-table-column>
        <af-table-column label="操作">
          <template v-slot="{ row }">
            <el-button
              v-if="hasPermission('CRMListSchedule')"
              style="margin-right: 4px"
              type="text"
              size="small"
              @click="addCRM(row.id)"
              >点击查看跟进进度
            </el-button>
            <el-button
              v-if="row.isDel != 0 && hasPermission('CRMListEfficacy')"
              type="text"
              size="small"
              @click="deleteConfirm(row)"
              style="margin-right: 4px"
              >重新生效
            </el-button>
            <el-button
              v-if="row.isDel == 0 && hasPermission('CRMListLoseEfficacy')"
              type="text"
              size="small"
              @click="deleteConfirm(row)"
              style="margin-right: 4px"
              >设为失效
            </el-button>

            <el-popconfirm
              v-show="hasPermission('CRMListDelete')"
              @confirm="removeConfirm(row.id)"
              title="删除后不可恢复，请确认是否继续删除?"
              confirmButtonText="确认"
              cancelButtonText="取消"
            >
              <el-button slot="reference" type="text" size="small"
                >删除
              </el-button>
            </el-popconfirm>
          </template>
        </af-table-column>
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
    <!-- 二维码 -->
    <InvestPopularizeManageQrCode></InvestPopularizeManageQrCode>
  </el-container>
</template>

<script>
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import InvestPopularizeManageQrCode from "@/components/assp/customer/InvestPopularizeManageQrCode.vue";
import CurrentUser from "@/currentUser.js";
import { saveAs } from "file-saver";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
export default {
  name: "CRMList",
  mixins: [Permission],
  components: { HtSelectDic, InvestPopularizeManageQrCode },
  data() {
    return {
      isDelete: false,
      maxHeight: 400,
      distributionCategory: [],
      loading: false,
      categoryList: [],
      typeList: [],
      channelList: [],
      queryInvestmentProvinceCode: "",
      queryInvestmentCityCode: "",
      queryFollowUpStatus: "",
      queryNotNull: "",
      queryStr: "",
      provinceList: [],
      cityList: [],
      investmentTypeList: [],
      followUpStatusList: [],
      data: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    const user = sessionStorage.getItem("currentUser");
    const iUser = JSON.parse(user);
    if (CurrentUser.isAsspSysAdmin() || CurrentUser.isAsspAdmin()) {
      this.isDelete = true;
    }
    this.$store.dispatch("ucenterDic/actionLoadProvince").then(res => {
      this.provinceList = res;
    });
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.typeList = res["typeKey"];
      this.channelList = res["channelKey"];
      this.investmentTypeList = res["investmentType"];
      this.followUpStatusList = res["followUpStatus"];
      let categoryList = res["categoryKey"];
      let obj = categoryList.filter(item =>
        iUser.allBelongClassify.some(x => item.key.indexOf(x) !== -1)
      );
      if (obj.length > 0) {
        this.distributionCategory = obj;
      }
      let isAsspAdmin = CurrentUser.isAsspAdmin();
      let isAsspSysAdmin = CurrentUser.isAsspSysAdmin();
      if (!isAsspAdmin && !isAsspSysAdmin) {
        if (obj.length > 0) {
          let arr = [...categoryList].filter(x =>
            [...obj].some(y => y.key == x.key)
          );
          this.categoryList = arr;
        }
      } else {
        this.categoryList = categoryList;
      }
      this.search();
    });
    this.initHeight();
  },
  methods: {
    selectChange(value) {
      this.$http
        .get(
          `${window.context.ucenterapi}/internal/region/getRegionListByPid?regionPid=${value}`
        )
        .then(resp => {
          this.cityList = resp.data.data;
        });
    },
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let url = `${window.context.portal}/assp-investment/opCustomerManagement/v1/importExcel`;
      var formData = new FormData();
      formData.append("file", file);
      if (this.distributionCategory && this.distributionCategory.length > 0) {
        formData.append(
          "distributionCategory",
          this.distributionCategory[0].key
        );
      }
      req.post(url, formData, "multipart/form-data").then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.search();
        }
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
      req
        .post(
          "${portal}/assp-investment/opCustomerManagement/v1/listJson",
          pageBean
        )
        .then(response => {
          this.exportList = response.data.rows;
          if (this.exportList.length > 0) {
            this.export2Excel();
          } else {
            this.$message.warning("改统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    export2Excel() {
      require.ensure([], () => {
        let investmentTypeList = this.investmentTypeList;
        let followUpStatusList = this.followUpStatusList;
        let categoryList = this.categoryList;
        let typeList = this.typeList;
        let channelList = this.channelList;
        let tHeader = [
          "姓名",
          "联系手机",
          "招商类型",
          "招商专员",
          "跟进状态",
          "下次跟进日期",
          "欲投资省份",
          "欲投资城市",
          "县级",
          "乡级",
          "市场级别",
          "欲投资品类",
          "录入类型",
          "来源渠道",
          "创建时间"
        ];
        let filterVal = [
          { key: "fullName" },
          { key: "phone" },
          {
            key: "investmentType",
            format: function(key) {
              var item = investmentTypeList.find(v => {
                return v.key == key;
              });
              if (item == undefined) {
                return key;
              }
              return item.name;
            }
          },
          { key: "investmentCommissioner" },
          {
            key: "followUpStatus",
            format: function(key) {
              var item = followUpStatusList.find(v => {
                return v.key == key;
              });
              if (item == undefined) {
                return key;
              }
              return item.name;
            }
          },
          {
            key: "nextFollowUpDate",
            format: function(key) {
              return moment(key).format("YYYY-MM-DD");
            }
          },
          { key: "investmentProvince" },
          { key: "investmentCity" },
          { key: "investmentCountyLevel" },
          { key: "investmentCountryLevel" },
          { key: "marketLevel" },
          {
            key: "distributionCategory",
            format: function(key) {
              var item = categoryList.find(v => {
                return v.key == key;
              });
              if (item == undefined) {
                return key;
              }
              return item.name;
            }
          },
          {
            key: "type",
            format: function(key) {
              var item = typeList.find(v => {
                return v.key == key;
              });
              if (item == undefined) {
                return key;
              }
              return item.name;
            }
          },
          {
            key: "channel",
            format: function(key) {
              var item = channelList.find(v => {
                return v.key == key;
              });
              if (item == undefined) {
                return key;
              }
              return item.name;
            }
          },
          {
            key: "createTime",
            format: function(key) {
              return moment(key).format("YYYY-MM-DD");
            }
          }
        ];
        let title = "客户管理列表";
        const list = this.exportList;
        const data = this.formatJson(filterVal, list);
        export_json_to_excel(tHeader, data, title);
      });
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
    downloadExcel() {
      var sUrl = window.location.origin + "/excel/CRMImportTemplate.xlsx";
      saveAs(sUrl, "客户管理导入模板.xlsx");
    },
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    addCRM(id) {
      if (!id) {
        if (this.distributionCategory && this.distributionCategory.length > 0) {
          this.$router.push({
            name: "CRMEdit",
            params: {
              distributionCategory: this.distributionCategory[0]
            }
          });
        }
      } else {
        this.$router.push("/CRMEdit/" + id);
      }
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
    getQuerys() {
      let querys = [];
      let isAsspInvestmentMarketClassify = CurrentUser.isAsspInvestmentMarketClassify();
      let isAsspSysAdmin = CurrentUser.isAsspSysAdmin();
      let isAsspAdmin = CurrentUser.isAsspAdmin();
      if (!isAsspInvestmentMarketClassify && !isAsspSysAdmin && !isAsspAdmin) {
        querys.push({
          property: "isDel",
          value: "0",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.distributionCategory && this.distributionCategory.length > 0) {
        let distributionCategory = [];
        this.distributionCategory.forEach(item => {
          distributionCategory.push(item.key);
        });
        querys.push({
          property: "distributionCategory",
          value: distributionCategory,
          group: "main",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.queryInvestmentCityCode) {
        querys.push({
          property: "investmentCityCode",
          value: this.queryInvestmentCityCode,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryInvestmentProvinceCode) {
        querys.push({
          property: "investmentProvinceCode",
          value: this.queryInvestmentProvinceCode,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryNotNull) {
        querys.push({
          property: "investmentCommissioner",
          value: "",
          group: "investmentCommissioner",
          operation: "IS_NULL",
          relation: "OR"
        });
        querys.push({
          property: "investmentCommissioner",
          value: "",
          group: "investmentCommissioner",
          operation: "EQUAL",
          relation: "OR"
        });
      }
      if (this.queryFollowUpStatus) {
        querys.push({
          property: "followUpStatus",
          value: this.queryFollowUpStatus,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "fullName",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "investmentCommissioner",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "phone",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "investmentCommissionerMobile",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      return querys;
    },
    removeConfirm(id) {
      let url =
        `${window.context.portal}/assp-investment/opCustomerManagement/v1/remove?ids=` +
        id;
      req.remove(url).then(res => {
        this.$message.success(res.data.message);
        this.search();
      });
    },
    deleteConfirm(row) {
      let url = `${window.context.portal}/assp-investment/opCustomerManagement/v1/updateData`;
      let isDel = 1;
      let msg = "已设置失效";
      if (row.isDel == 1) {
        isDel = 0;
        msg = "已重新生效";
      }
      req.post(url, { id: row.id, isDel: isDel }).then(res => {
        this.$message.success(msg);
        this.search();
      });
    },
    search(resetPage) {
      if (this.categoryList == undefined || this.categoryList.length == 0) {
        return;
      }
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      this.loading = true;
      req
        .post(
          "${portal}/assp-investment/opCustomerManagement/v1/listJson",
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

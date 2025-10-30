<template>
  <el-container style="margin: 0 auto;">
    <el-header ref="searchPanel" height="60px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item label="欲投资城市">
          <el-select
            ref="elSelect"
            style="width:100%;"
            v-model="cityNames"
            multiple
            placeholder="全部"
            @focus="showUCRegoinDialog"
            clearable
          >
            <el-option
              v-for="item in cityList"
              :key="item.id"
              :label="item.name"
              :value="item.code"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="欲投资品类">
          <HtSelectDic
            style="display:inline-block;"
            v-model="queryCategory"
            dickey="categoryKey"
            placeholder="全部"
          ></HtSelectDic>
        </el-form-item>
        <el-form-item>
          <el-input
            size="small"
            style="width:215px"
            clearable
            placeholder="输入客户姓名/手机号"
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
            v-if="hasPermission('customerManagementListAdd')"
            style="margin-right: 20px"
            size="small"
            icon="el-icon-plus"
            type="primary"
            @click="addCustomer('')"
            >新增
          </el-button>
          <el-dropdown
            v-if="hasPermission('customerManagementListMore')"
            trigger="click"
            size="small"
            @command="handleCommand"
          >
            <el-button size="small" icon="el-icon-more" type="primary"
              >更多</el-button
            >
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                v-if="hasPermission('customerManagementListBatchExport')"
                command="importExcel"
                >批量导入</el-dropdown-item
              >
              <el-dropdown-item
                v-if="hasPermission('customerManagementListExport')"
                command="exportExcel"
                >导出</el-dropdown-item
              >
              <el-dropdown-item
                v-if="hasPermission('customerManagementListDownload')"
                command="downloadExcel"
                >下载导入模板</el-dropdown-item
              >
            </el-dropdown-menu>
          </el-dropdown>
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
        <el-table-column
          prop="fullName"
          label="姓名"
          width="150"
        ></el-table-column>
        <af-table-column prop="phone" label="联系手机"></af-table-column>
        <af-table-column prop="province" label="欲投资省份"></af-table-column>
        <af-table-column prop="city" label="欲投资城市"></af-table-column>
        <af-table-column prop="category" label="欲投资品类">
          <template v-slot="{ row }">
            {{ row.category | format(categoryList) }}
          </template>
        </af-table-column>
        <af-table-column label="录入类型">
          <template v-slot="{ row }">
            {{ row.type | format(typeList) }}
          </template>
        </af-table-column>
        <af-table-column label="来源渠道">
          <template v-slot="{ row }">
            {{ row.channel | format(channelList) }}
          </template>
        </af-table-column>
        <af-table-column label="分配状态">
          <template v-slot="{ row }">
            <span v-if="row.category"> 已分配 </span>
            <span v-else> 未分配 </span>
          </template>
        </af-table-column>
        <el-table-column label="创建时间" width="200">
          <template v-slot="{ row }">
            {{ row.createTime | dataFormat }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180">
          <template v-slot="{ row }">
            <el-button
              v-if="hasPermission('customerManagementListEdit')"
              style="margin-right: 5px"
              type="success"
              size="small"
              icon="el-icon-edit"
              plain
              @click="addCustomer(row.id)"
              >编辑
            </el-button>
            <el-popconfirm
              v-if="hasPermission('customerManagementListDelete')"
              @confirm="deleteConfirm(row.id)"
              title="删除后不可恢复，请确认是否继续删除?"
              confirmButtonText="确认"
              cancelButtonText="取消"
            >
              <el-button
                slot="reference"
                type="primary"
                size="small"
                icon="el-icon-delete"
                plain
                >删除
              </el-button>
            </el-popconfirm>
          </template>
        </el-table-column>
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
    <UCRegoinDialog
      ref="uCRegoinDialog"
      @onConfirm="onConfirm"
      :appendToBody="true"
      show-checkbox
      accordion
    ></UCRegoinDialog>
    <!-- 二维码 -->
    <InvestPopularizeManageQrCode></InvestPopularizeManageQrCode>
  </el-container>
</template>

<script>
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCRegoinDialog from "@/components/dialog/UCRegoinDialog.vue";
import InvestPopularizeManageQrCode from "@/components/assp/customer/InvestPopularizeManageQrCode.vue";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import moment from "moment"; //日期格式化插件
import { saveAs } from "file-saver";
import Permission from "@/mixins/permission.js";

export default {
  name: "customerManagement",
  mixins: [Permission],
  components: { HtSelectDic, UCRegoinDialog, InvestPopularizeManageQrCode },
  data() {
    return {
      maxHeight: 400,
      loading: false,
      cityList: [],
      cityNames: [],
      marketLevelList: [{ key: "A1", value: "A1" }],
      categoryList: [],
      typeList: [],
      exportList: [],
      channelList: [],
      queryStr: "",
      queryCitys: [],
      queryMarketLevel: "",
      queryCategory: "",
      data: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.categoryList = res["categoryKey"];
      this.typeList = res["typeKey"];
      this.channelList = res["channelKey"];
      this.search();
    });
    this.initHeight();
  },
  methods: {
    handleCommand(command) {
      eval("this." + command + "()");
    },
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let url = `${window.context.portal}/assp/investmentManagement/v1/importExcel`;
      var formData = new FormData();
      formData.append("file", file);
      req.post(url, formData, "multipart/form-data").then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.search();
        }
      });
    },
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    downloadExcel() {
      var sUrl = window.location.origin + "/excel/customersImportTemplate.xlsx";
      saveAs(sUrl, "意向客户导入模板.xlsx");
    },
    addCustomer(id) {
      if (!id) {
        this.$router.push("/customerManagementAdd");
      } else {
        this.$router.push("/customerManagementEdit/" + id);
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
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { pageBean: null };
      pageBean.querys = this.getQuerys();
      req
        .post("${portal}/assp/investmentManagement/v1/listJson", pageBean)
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
    getQuerys() {
      let querys = [];
      if (this.queryMarketLevel) {
        querys.push({
          property: "marketLevel",
          value: this.queryMarketLevel,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryCategory) {
        querys.push({
          property: "category",
          value: this.queryCategory,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.cityNames && this.cityNames.length > 0) {
        querys.push({
          property: "cityCode",
          value: this.cityNames,
          group: "provinceCityCode",
          operation: "IN",
          relation: "OR"
        });

        querys.push({
          property: "provinceCode",
          value: this.cityNames,
          group: "provinceCityCode",
          operation: "IN",
          relation: "OR"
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
          property: "phone",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      return querys;
    },
    export2Excel() {
      require.ensure([], () => {
        let categoryList = this.categoryList;
        let typeList = this.typeList;
        let channelList = this.channelList;
        let tHeader = [
          "姓名",
          "联系手机",
          "欲投资省份",
          "欲投资城市",
          "欲投资品类",
          "录入类型",
          "来源渠道",
          "创建时间",
          "其它说明"
        ];
        let filterVal = [
          { key: "fullName" },
          { key: "phone" },
          { key: "province" },
          { key: "city" },
          {
            key: "category",
            format: function(key) {
              let resultLabel = [];
              if (key) {
                let dictKeys = key.split(",");
                dictKeys.forEach(val => {
                  var item = categoryList.find(v => {
                    return v.key == val;
                  });
                  if (item) {
                    resultLabel.push(item.name);
                  }
                });
              }
              return resultLabel.join(",");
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
          },
          { key: "remarks" }
        ];
        let title = "招商管理列表";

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
    deleteConfirm(id) {
      let url =
        `${window.context.portal}/assp/investmentManagement/v1/remove?ids=` +
        id;
      req.remove(url).then(res => {
        this.$message.success(res.data.message);
        this.search();
      });
    },
    showUCRegoinDialog() {
      this.$refs.elSelect.blur();
      this.$refs.uCRegoinDialog.showDialog();
    },
    onConfirm(citys) {
      this.cityList = citys;
      this.cityNames = [];
      citys.forEach(item => {
        this.cityNames.push(item.code);
      });
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      this.loading = true;
      req
        .post("${portal}/assp/investmentManagement/v1/listJson", pageBean)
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

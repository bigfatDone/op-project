<template>
  <el-container>
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main>
        <el-form
          :inline="true"
          label-position="right"
          size="small"
          label-width="80px;"
          label-suffix=":"
        >
          <el-row v-if="!advancedFilter">
            <el-form-item>
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入主题名称"
                v-model="searchForm.TITLE"
              >
                <el-button
                  slot="append"
                  icon="el-icon-search"
                  @click="search()"
                ></el-button>
              </el-input>
            </el-form-item>
            <el-form-item>
              <el-button
                style="margin-left: 25px"
                size="small"
                type="primary"
                @click="advancedFilter = true"
                >高级筛选
              </el-button>
            </el-form-item>
            <el-form-item class="f-r" v-if="isShowButton()">
              <el-popover placement="left" trigger="click">
                <el-button
                  style="margin-left: 20px"
                  size="small"
                  type="primary"
                  @click="downTemplate"
                  >获取模板
                </el-button>
                <input
                  type="file"
                  accept="xlsx/xls"
                  name="file"
                  v-show="false"
                  ref="fileToUpload"
                  @change="fileSelected"
                />
                <el-button
                  style="margin-left: 20px"
                  size="small"
                  type="primary"
                  @click="importExcel"
                  >导入数据
                </el-button>
                <el-button slot="reference" size="small" type="primary"
                  >批量导入</el-button
                >
              </el-popover>
            </el-form-item>
            <el-form-item class="f-r" v-if="isShowButton()">
              <el-button
                style="margin-left: 20px"
                size="small"
                type="primary"
                @click="startFill"
                >开始填报
              </el-button>
            </el-form-item>
          </el-row>
          <el-row v-else>
            <el-form-item label="主题" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入主题名称"
                v-model="searchForm.TITLE"
              ></el-input>
            </el-form-item>
            <el-form-item label="整改项目编码" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入整改项目编码"
                v-model="searchForm.CHANGE_ITEM_CODE_"
              ></el-input>
            </el-form-item>
            <el-form-item label="店面名称" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入店面名称"
                v-model="searchForm.SHOP_NAME_"
              ></el-input>
            </el-form-item>
            <el-form-item label="门店自编码" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入门店自编码"
                v-model="searchForm.SHOP_CODE_"
              ></el-input>
            </el-form-item>
            <el-form-item label="商场编码" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入商场编码"
                v-model="searchForm.ORG_NO_"
              ></el-input>
            </el-form-item>
            <el-form-item label="门店编码" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入门店编码"
                v-model="searchForm.CLASSIFY_SHOP_CODE_"
              ></el-input>
            </el-form-item>
            <el-form-item label="设计师" label-width="100px">
              <el-input
                size="small"
                style="width:210px"
                clearable
                placeholder="请输入设计师"
                v-model="searchForm.DESIGNER_"
              ></el-input>
            </el-form-item>
            <el-form-item label="店面类型" label-width="100px">
              <el-select v-model="searchForm.SHOP_TYPE_">
                <el-option label="全部" value=""></el-option>
                <el-option label="旗舰店" value="旗舰店"></el-option>
                <el-option label="橱卫综合店" value="橱卫综合店"></el-option>
                <el-option label="社区店" value="社区店"></el-option>
                <el-option label="国美店" value="国美店"></el-option>
                <el-option label="家装店" value="家装店"></el-option>
                <el-option label="分销店" value="分销店"></el-option>
                <el-option label="购物中心店" value="购物中心店"></el-option>
                <el-option label="整装店" value="整装店"></el-option>
                <el-option label="标准店" value="标准店"></el-option>
                <el-option
                  label="BAUNIS高端店"
                  value="BAUNIS高端店"
                ></el-option>
                <el-option
                  label="百货电器专卖店"
                  value="百货电器专卖店"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="整改类型" label-width="100px">
              <el-select v-model="searchForm.CHANGE_TYPE_">
                <el-option label="全部" value=""></el-option>
                <el-option label="新开店面" value="新开店面"></el-option>
                <el-option label="局部扩店" value="局部扩店"></el-option>
                <el-option label="全新扩店" value="全新扩店"></el-option>
                <el-option label="局部整改" value="局部整改"></el-option>
                <el-option label="全新整改" value="全新整改"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="当前节点" label-width="100px">
              <el-select v-model="searchForm.NODE_NAMES_">
                <el-option label="全部" value=""></el-option>
                <el-option
                  label="商场管理员初审"
                  value="商场管理员初审"
                ></el-option>
                <el-option label="数据办终审" value="数据办终审"></el-option>
                <el-option
                  label="展示设计部管理员填报"
                  value="展示设计部管理员填报"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-row class="searchHandle">
              <el-form-item>
                <el-button
                  style="margin-left: 20px"
                  size="small"
                  type="primary"
                  @click="search(true)"
                  >搜索
                </el-button>
              </el-form-item>
              <el-form-item>
                <el-button
                  style="margin-left: 20px"
                  size="small"
                  type="primary"
                  @click="reset(true)"
                  >重置
                </el-button>
              </el-form-item>
              <el-form-item>
                <el-button
                  style="margin-left: 20px"
                  size="small"
                  type="primary"
                  @click="advancedFilter = false"
                  >取消
                </el-button>
              </el-form-item>
            </el-row>
          </el-row>
        </el-form>
        <el-tabs
          v-model="editableTabsValue"
          type="card"
          @tab-click="handleClick"
        >
          <el-tab-pane
            v-for="(item, index) in editableTabs"
            :key="index"
            :label="item.title"
            :name="item.name"
          >
            <el-table
              border
              :data="datas"
              style="width: 100%"
              :max-height="tableHeight"
              v-loading="loading"
            >
              <el-table-column
                v-for="config in tableHeader"
                :key="config.prop"
                :label="config.label"
                :min-width="config.width || 100"
                align="center"
              >
                <template slot-scope="scope">
                  <span v-if="config.prop === 'STATUS_'">
                    <span
                      class="cell"
                      v-for="status in statusArray"
                      v-show="scope.row.STATUS_ == status.value"
                      :type="status.type"
                      :key="status.value"
                    >
                      {{ status.text }}
                    </span>
                  </span>
                  <span v-else-if="config.prop === 'CREATE_TIME_'">{{
                    scope.row[config.prop] | dateformat("yyyy-MM-dd HH:mm:ss")
                  }}</span>
                  <span v-else>{{ scope.row[config.prop] }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="操作" fixed="right">
                <template slot-scope="scope">
                  <el-button
                    @click="viewInstances(scope.row)"
                    type="primary"
                    size="small"
                    >查看</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <el-pagination
              small
              :disabled="loading"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="pagination.page"
              :page-sizes="[10, 20, 50, 100, 200, 300]"
              :page-size="pagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
            ></el-pagination>
          </el-tab-pane>
        </el-tabs>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import { mapState } from "vuex";

import req from "@/request.js";
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import utils from "@/utils.js";

export default {
  name: "myDjTask",
  components: {},
  data() {
    return {
      activeName: "pending",
      editableTabsValue: "",
      editableTabs: [
        {
          title: "全部",
          name: ""
        },
        {
          title: "进行中",
          name: "running"
        },
        {
          title: "已完成",
          name: "end"
        }
      ],
      tabIndex: 1,
      headerConfig: [
        {
          label: "主题",
          prop: "TITLE",
          width: 350
        },
        {
          label: "整改项目编码",
          prop: "CHANGE_ITEM_CODE_",
          width: 200
        },
        {
          label: "状态",
          prop: "STATUS_"
        },
        {
          label: "当前节点",
          prop: "NODE_NAMES_",
          width: 150
        },
        {
          label: "店面名称",
          prop: "SHOP_NAME_"
        },
        {
          label: "门店编码",
          prop: "CLASSIFY_SHOP_CODE_",
          width: 200
        },
        {
          label: "门店自编码",
          prop: "SHOP_CODE_"
        },
        {
          label: "店面类型",
          prop: "SHOP_TYPE_"
        },
        {
          label: "整改类型",
          prop: "CHANGE_TYPE_"
        },
        {
          label: "设计师",
          prop: "DESIGNER_"
        },
        {
          label: "创建人",
          prop: "CREATOR_"
        },
        {
          label: "创建时间",
          prop: "CREATE_TIME_",
          type: "date",
          width: 200
        }
      ],
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        },
        { text: "驳回", value: "back", type: "danger" },
        {
          text: "驳回到发起人",
          value: "backToStart",
          type: "danger"
        },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "人工结束",
          value: "manualend",
          type: "info"
        },
        { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      datas: [],
      form: {},
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      loading: false,
      searchForm: {
        TITLE: "",
        CHANGE_ITEM_CODE_: "",
        SHOP_NAME_: "",
        SHOP_CODE_: "",
        ORG_NO_: "",
        CLASSIFY_SHOP_CODE_: "",
        DESIGNER_: "",
        SHOP_TYPE_: "",
        CHANGE_TYPE_: "",
        NODE_NAMES_: ""
      },
      advancedFilter: false,
      pageName: "",
      JumPurl: "",
      flowId: "",
      templateUrl: "",
      importApi: "",
      dataListsApi: "",
      flowIdApi: "oftenFlow/getFlowId",
      flowKey: "",
      tableHeight: "0"
    };
  },
  watch: {
    advancedFilter(val) {
      this.reset();
    },
    $route(to, from) {
      this.pageName = to.name;
      this.pagination = {
        page: 1,
        pageSize: 20,
        total: 0
      };
      this.reset();
      this.pageData();
    }
  },
  computed: mapState({
    role: state => state.login.currentUser.authorities || {},
    tableHeader: function() {
      let header = [];
      if (this.flowKey === "dmyslc") {
        header = this.headerConfig.filter(val => val.label !== "当前节点");
      } else {
        header = this.headerConfig;
      }
      return header;
    }
  }),
  methods: {
    search() {
      this.getData(this.searchForm);
    },
    reset() {
      for (const key in this.searchForm) {
        this.searchForm[key] = "";
      }
    },
    handleClick(tab) {
      let obj = {
        STATUS_: tab.name
      };
      tab.name !== "" ? this.getData(obj) : this.getData();
    },
    // 开始填报
    startFill() {
      this.$router.push({
        path: "/agentStart/" + this.flowId + "/0",
        query: { name: "changeSent" }
      });
    },
    // 查看详情
    viewInstances(row) {
      this.$router.push("/inst/" + row.PROC_INST_ID_ + "/request");
    },
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.getData();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.getData();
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
    downTemplate() {
      window.location.href = this.templateUrl;
    },
    importExcel() {
      this.$refs.fileToUpload.value = "";
      this.$refs.fileToUpload.click();
    },
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      var formData = new FormData();
      formData.append("file", file);
      req.post(this.importApi, formData, "multipart/form-data").then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.search();
        }
      });
    },
    pageData() {
      this.pageName = this.$route.name;
      //整改
      if (this.pageName === "shopRectify") {
        this.dataListsApi = "shopFlow/getAllDmzgRecord";
        this.flowKey = "dmzgys";
        this.importApi = `${
          window.context.portal
        }/assp/shopChange/v1/importExcelChange`;
        this.templateUrl =
          " https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/templateFiles/%E6%95%B4%E6%94%B9%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx";
      } else {
        this.dataListsApi = "shopFlow/getShopCheckRecord";
        this.flowKey = "dmyslc";
        this.importApi = `${
          window.context.portal
        }/assp/shopChange/v1/importExcelCheck`;
        this.templateUrl =
          "https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/templateFiles/%E9%AA%8C%E6%94%B6%E5%AF%BC%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx";
      }
      this.getData();
      this.getflowId();
    },
    isShowButton() {
      if (
        (this.role.some(val => val.authority === "DMYP_STSJS") &&
          this.pageName === "shopCheck") ||
        (this.role.some(val => val.authority === "DMYP_ZSSJYYZY") &&
          this.pageName === "shopRectify") ||
        (this.role.some(val => val.authority === "DMYP_SCGLY") &&
          this.pageName === "shopRectify") ||
        (this.role.some(val => val.authority === "DMYP_SJB") &&
          this.pageName === "shopRectify") ||
        this.role.some(val => val.authority === "asspAdmin") ||
        this.role.some(val => val.authority === "asspDeveAdmin")
      ) {
        return true;
      }
    },
    getData(querysObj) {
      this.loading = true;
      let querys = [];
      if (querysObj !== undefined) {
        for (const key in querysObj) {
          if (querysObj[key] !== "") {
            querys.push({
              property: key,
              value: querysObj[key],
              group: "main",
              operation: "LIKE",
              relation: "AND"
            });
          }
        }
      }
      let data = {
        pageBean: this.pagination,
        querys
      };
      this.$store.dispatch(this.dataListsApi, data).then(res => {
        if (res.status === 200) {
          this.datas = res.data.rows;
          this.pagination = {
            page: res.data.page,
            pageSize: res.data.pageSize,
            total: res.data.total
          };
        }
        this.loading = false;
      });
    },
    getflowId() {
      let querys = [
        {
          property: "defKey",
          value: this.flowKey,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "is_main_",
          value: "Y",
          group: "main",
          operation: "LIKE",
          relation: "AND"
        }
      ];
      let data = {
        pageBean: this.pagination,
        querys
      };
      this.$store.dispatch(this.flowIdApi, data).then(res => {
        if (res.status === 200) {
          this.flowId = res.data.rows[0].defId;
        }
      });
    }
  },
  created() {
    this.pageData();
    let height = document.documentElement.clientHeight;
    if (height <= 850) {
      this.tableHeight = document.documentElement.clientHeight * 0.66;
    } else {
      this.tableHeight = document.documentElement.clientHeight * 0.72;
    }
  }
};
</script>

<style lang="scss" scoped>
.f-r {
  float: right;
}
::v-deep {
  .el-table {
    width: 99.9% !important;
    // max-height: 680px;
    // overflow-y: scroll;
  }
  .fillDialog {
    .el-input__inner {
      height: 24px;
      line-height: 24px;
      width: 250px;
    }
    .el-form-item {
      width: 30%;
    }
  }
  .searchHandle {
    display: flex;
    justify-content: center;
  }
}
</style>

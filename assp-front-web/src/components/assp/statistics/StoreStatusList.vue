<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto;">
      <el-header height="80px;">
        <div style="padding: 10px 0">
          <el-form inline label-position="right" size="mini">
            <el-form-item label="实际点将开始时间">
              <el-date-picker
                v-model="djDate"
                type="daterange"
                value-format="yyyy-MM-dd"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="商场名称">
              <el-input
                v-model="queryStr"
                clearable
                placeholder="输入商场名称名称关键字"
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-button
                icon="el-icon-search"
                @click="search(true)"
                type="primary"
                >查询
              </el-button>
              <el-button
                v-if="hasPermission('djReportExport')"
                @click="exportExcel"
                icon="el-icon-right"
                type="primary"
                >导出
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </el-header>
      <el-main style="padding-top:0">
        <el-table
          :data="tableData"
          stripe
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
          border
          style="width: 100%"
          v-loading.fullscreen.lock="fullscreenLoading"
        >
          <el-table-column
            type="index"
            sortable
            width="50"
            label="序号"
            v-if="businessOnlineId && pointWillType"
          ></el-table-column>
          <template
            v-for="(col, colIndex) in tHeader[
              businessOnlineId + '-' + pointWillType
            ]"
          >
            <af-table-column
              v-if="col.label === '点将类型'"
              :key="colIndex"
              prop="djType"
              label="点将类型"
              width="150"
              align="center"
            >
              <template v-slot="{ row }">
                <div
                  class="cell"
                  v-show="row.djsType == s.key"
                  v-for="s in dicDjTypeList"
                  :key="s.key"
                >
                  {{ s.name }}
                </div>
              </template>
            </af-table-column>
            <af-table-column
              v-else
              :key="colIndex"
              :prop="col.prop"
              :label="col.label"
              :align="col.align ? col.align : 'center'"
              :width="col.width ? col.width : 150"
            ></af-table-column>
          </template>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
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
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import CurrentUser from "@/currentUser.js";
import Permission from "@/mixins/permission.js";

export default {
  name: "StoreStatusList",
  mixins: [Permission],
  components: {},
  data() {
    return {
      orgDialog: true,
      fullscreenLoading: false,
      classifyIds: [],
      ROOT_AGENT_TYPE: [],
      loading: false,
      pointWillType: "",
      pointWillTypePermission: "w",
      businessOnlineIdPermission: "w",
      djDate: "",
      queryStr: "",
      serviceDeptId: [],
      orgBelongClassifyList: [],
      marketClassify: [],
      businessOnlineId: "",
      djsList: "",
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      djTypeList: [],
      dicDjTypeList: [],
      orgBelongClassifyId: [],
      tableData: [],
      brandDic: [],
      isDepartmentAdmin: false,
      isClassifyManager: false,
      tHeader: {
        // 整装大家居-主动营销点将
        "OP-DJG1-ZDYXDJ": [
          {
            prop: "orgBelongClassifySalesName",
            label: "所属经销部"
          },
          {
            prop: "orgBelongClassifyName", //
            label: "线别"
          },
          {
            prop: "orgName",
            label: "商场名称"
          },
          {
            prop: "marketLevel",
            label: "商场级别"
          },
          {
            prop: "orgId",
            label: "组织编码"
          },
          {
            prop: "djsType",
            label: "点将类型"
          },
          {
            prop: "startDt",
            label: "实际点将开始时间"
          },
          // {
          //   prop: "endDt",
          //   label: "实际点将结束时间"
          // },
          {
            prop: "djNumber",
            label: "点将总次数"
          },
          {
            prop: "djCost",
            label: "点将费用"
          },
          {
            prop: "orderReceivingTargets",
            label: "接单总目标"
          },
          {
            prop: "totalOrders",
            label: "实际接单总户数"
          },
          {
            prop: "averageRate",
            label: "实际平均接单户数"
          },
          {
            prop: "achievingRate",
            label: "接单目标完成率"
          },
          {
            prop: "serviceSupportSatisfaction",
            label: "服务支持满意度"
          },
          {
            prop: "remarks",
            label: "备注"
          }
        ],
        // 整装大家居-培训点将
        "OP-DJG1-PXDJ": [
          {
            prop: "orgBelongClassifySalesName",
            label: "所属经销部"
          },
          {
            prop: "orgBelongClassifyName", //
            label: "线别"
          },
          {
            prop: "orgName",
            label: "商场名称"
          },
          {
            prop: "marketLevel",
            label: "商场级别"
          },
          {
            prop: "orgId",
            label: "组织编码"
          },
          {
            prop: "djsType",
            label: "点将类型"
          },
          {
            prop: "startDt",
            label: "实际点将开始时间"
          },
          // {
          //   prop: "endDt",
          //   label: "实际点将结束时间"
          // },
          {
            prop: "djNumber",
            label: "点将总次数"
          },
          {
            prop: "djCost",
            label: "点将费用"
          },
          {
            prop: "pointTrain",
            label: "基础培训"
          },
          {
            prop: "regionTrain",
            label: "专项培训"
          },
          {
            prop: "inductionTrain",
            label: "V8打造"
          },
          {
            prop: "specialTrain",
            label: "入职/区域培训"
          },
          {
            prop: "webcastTrain",
            label: "集团点将"
          },
          {
            prop: "designMajor",
            label: "设计专业"
          },
          {
            prop: "installMajor",
            label: "安装专业"
          },
          {
            prop: "operateMajor",
            label: "运营专业"
          },
          {
            prop: "saleMajor",
            label: "销售专业"
          },
          {
            prop: "serviceSupportSatisfaction",
            label: "服务支持满意度"
          },
          {
            prop: "remarks",
            label: "备注"
          }
        ]
      }
    };
  },
  props: ["businessLineId", "djType"],
  computed: {
    isAdmin({ $currentUser }) {
      let isAdmin = $currentUser.isAsspAdmin();
      let isAsspSysAdmin = $currentUser.isAsspSysAdmin();
      let isAsspGroupAdmin = $currentUser.isAsspGroupAdmin();
      return isAdmin || isAsspSysAdmin || isAsspGroupAdmin;
    }
  },
  created() {
    this.businessOnlineId = this.businessLineId;
    this.pointWillType = this.djType;
    this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
      this.brandDic = resp.ROOT_brand;
      this.ROOT_AGENT_TYPE = resp.ROOT_AGENT_TYPE;
      this.marketClassify = resp.ROOT_market_classify.filter(function(item) {
        return item.value == "OP-DJG1";
      });
    });

    setTimeout(() => {
      this.initialization();
    });
  },
  mounted() {
    console.log("xxxxxx");
    this.search(true);
  },
  watch: {
    djType: function(nval) {
      this.search(true);
    }
  },
  methods: {
    async initialization() {
      this.orgBelongClassifyId = [];
      let resData = await this.getDjTypeList();
      // this.djTypeList = resData;
      this.dicDjTypeList = resData;
      resData.forEach(item => {
        this.djsList[item.key] = item.name;
      });
    },
    getDjTypeList() {
      this.djsList = [];
      return new Promise((resolve, reject) => {
        this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
          resolve(res["djlx"]);
        });
      });
    },
    getCurrentDept(departmentId) {
      return this.$http.get(
        "${ucenterapi}/internal/department/getDepartmentById?departmentId=" +
          departmentId
      );
    },
    getQueryConfig(orgPath) {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            "${portal}/assp/djQueryConfigure/v1/getMyConfigure?orgPath=" +
              orgPath
          )
          .then(res => {
            resolve(res.data);
          });
      });
    },

    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.loadData();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.loadData();
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      this.loadData();
    },
    async loadData() {
      if (!this.businessOnlineId || !this.pointWillType) return;
      this.fullscreenLoading = true;
      let pageBean = {
        businessOnlineId: this.businessOnlineId,
        djsType: this.pointWillType,
        searchKeyWord: this.queryStr,
        pageSize: this.pagination.pageSize,
        pageNum: this.pagination.page
      };
      if (this.djDate && this.djDate.length) {
        pageBean.startTime = this.djDate[0];
        pageBean.endTime = this.djDate[1];
      }
      req
        .post("${portal}/assp/djApplyBase/v1/orgInfoList", pageBean)
        .then(response => {
          this.tableData = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    // 导出
    exportExcel() {
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = {
        businessOnlineId: this.businessOnlineId,
        djsType: this.pointWillType,
        searchKeyWord: this.queryStr
      };
      if (this.djDate && this.djDate.length) {
        pageBean.startTime = this.djDate[0];
        pageBean.endTime = this.djDate[1];
      }
      this.$http
        .post("${portal}/assp/djApplyBase/v1/exportOrgDj", pageBean, "blob")
        .then(res => {
          if (res.status) {
            let blob = res.data;
            let anchor = document.createElement("a");
            anchor.download = `商场状态报表.xls`;
            anchor.href = URL.createObjectURL(blob);
            document.body.appendChild(anchor);
            anchor.click();
            this.$message.success("导出成功");
          } else {
            this.$message.warning("统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>

<style lang="scss" scoped>
.select-service {
  max-height: 150px;
  overflow: auto;
  // 隐藏滚动条
  &::-webkit-scrollbar {
    width: 0;
    background-color: transparent;
  }
  .el-dialog__wrapper {
    scrollbar-width: none;
  }
  .el-select__tags {
    top: 0px;
    height: 100%;
    overflow: auto;
    // 隐藏滚动条
    &::-webkit-scrollbar {
      width: 0;
      background-color: transparent;
    }
    .el-dialog__wrapper {
      scrollbar-width: none;
    }
  }
}
</style>

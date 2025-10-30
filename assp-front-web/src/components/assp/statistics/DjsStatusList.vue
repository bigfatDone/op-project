<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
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
            <el-form-item label="点将师">
              <el-input
                v-model="queryStr"
                clearable
                placeholder="输入点将师名称关键字"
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
      <el-main style="padding-top: 0">
        <el-table
          :data="tableData"
          v-if="showTable"
          border
          style="width: 100%"
          v-loading.fullscreen.lock="fullscreenLoading"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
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
                  v-show="row.djType == s.key"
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
  name: "DjStatusList",
  mixins: [Permission],
  components: {},
  data() {
    return {
      showTable: false,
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
        pageSize: 20,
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
            prop: "djType",
            label: "点将类型"
          },
          {
            prop: "deptName",
            label: "所属部门"
          },
          // {
          //   prop: "orgBelongClassifyName",
          //   label: "线别"
          // },
          {
            prop: "positionName",
            label: "岗位"
          },
          {
            prop: "fullName",
            label: "姓名"
          },
          {
            prop: "quotationPrice",
            label: "牌价"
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
            label: "点将次数"
          },
          {
            prop: "orgNumber",
            label: "点将商场总数"
          },
          {
            prop: "marketLevelA",
            label: "A级商场数"
          },
          {
            prop: "marketLevelB",
            label: "B级商场数"
          },
          {
            prop: "marketLevelC",
            label: "C级商场数"
          },
          {
            prop: "totalServiceDays",
            label: "点将总天数"
          },
          {
            prop: "dayAverage",
            label: "平均点将天数"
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
            prop: "achievingRate",
            label: "接单目标完成率"
          },
          {
            prop: "averageRate",
            label: "实际平均接单户数"
          },
          {
            prop: "pointsRate",
            label: "复点率"
          },
          {
            prop: "totalCost",
            label: "点将总费用"
          },
          {
            prop: "serviceSupportSatisfaction",
            label: "服务满意支持度"
          },
          {
            prop: "remarks",
            label: "备注"
          }
        ],
        // 整装大家居-培训点将
        "OP-DJG1-PXDJ": [
          {
            prop: "djType",
            label: "点将类型"
          },
          {
            prop: "deptName", // 所属经销部
            label: "所属部门"
          },
          // {
          //   prop: "orgBelongClassifyName",
          //   label: "线别"
          // },
          {
            prop: "positionName",
            label: "岗位"
          },
          {
            prop: "fullName",
            label: "姓名"
          },
          {
            prop: "quotationPrice",
            label: "牌价"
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
            label: "点将次数"
          },
          {
            prop: "orgNumber",
            label: "点将商场总数"
          },
          {
            prop: "marketLevelA",
            label: "A级商场数"
          },
          {
            prop: "marketLevelB",
            label: "B级商场数"
          },
          {
            prop: "marketLevelC",
            label: "C级商场数"
          },
          {
            prop: "totalServiceDays",
            label: "点将总天数"
          },
          {
            prop: "dayAverage",
            label: "平均点将天数"
          },
          {
            prop: "pointsRate",
            label: "复点率"
          },
          {
            prop: "totalCost",
            label: "点将总费用"
          },
          {
            prop: "serviceSupportSatisfaction",
            label: "服务满意支持度"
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
  watch: {
    djType: function(nval) {
      this.search(true);
    }
  },
  created() {
    this.businessOnlineId = this.businessLineId;
    this.pointWillType = this.djType;
    this.search(true);
    this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
      this.brandDic = resp.ROOT_brand;
      this.ROOT_AGENT_TYPE = resp.ROOT_AGENT_TYPE;
    });

    setTimeout(() => {
      this.initialization();
    });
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
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      this.loadData();
    },
    getQuerys() {
      let q = [];
      if (this.businessOnlineId) {
        q.push({
          property: "BUSINESS_LINE_ID_",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.pointWillType) {
        q.push({
          property: "DJ_TYPE_",
          value: this.pointWillType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djDate) {
        q.push({
          property: "START_TIME_",
          value: this.djDate,
          operation: "BETWEEN",
          group: "datetime",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        q.push({
          property: "FULL_NAME_",
          value: this.queryStr,
          operation: "LIKE",
          group: "datetime",
          relation: "AND"
        });
      }
      return q;
    },
    async loadData() {
      if (!this.businessOnlineId || !this.pointWillType) return;
      this.showTable = false;
      this.fullscreenLoading = true;
      let pageBean = { pageBean: this.pagination };
      pageBean.querys = this.getQuerys();
      req
        .post("${portal}/assp/djsInfo/v1/djsInfoList", pageBean)
        .then(response => {
          this.showTable = true;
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
      let pageBean = { pageBean: null, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/djsInfo/v1/exportDjsInfo", pageBean, "blob")
        .then(res => {
          if (res.status) {
            let blob = res.data;
            let anchor = document.createElement("a");
            anchor.download = `点将师状态报表.xls`;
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

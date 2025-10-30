<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div style="padding: 10px 0">
          <el-form inline label-position="right" size="mini">
            <el-form-item label="管理部门:">
              <ht-select
                v-model="curDepartment"
                clearable
                :options="departmentsList"
                :props="{ key: 'key', value: 'name' }"
                placeholder="请选择管理部门"
              />
            </el-form-item>
            <el-form-item label="点将形式:">
              <ht-select
                v-model="curDjStyle"
                clearable
                :options="djStyles"
                :props="{ key: 'key', value: 'name' }"
                placeholder="请选择点将形式"
              />
            </el-form-item>
            <el-form-item label="培训类型:">
              <ht-select
                v-model="curTrainType"
                clearable
                :options="trainTypes"
                :props="{ key: 'key', value: 'name' }"
                placeholder="请选培训类型"
              />
            </el-form-item>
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
            <el-form-item>
              <el-button icon="el-icon-search" @click="search()" type="primary"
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
          border
          style="width: 100%"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column
            type="index"
            sortable
            width="50"
            label="序号"
          ></el-table-column>
          <el-table-column label="管理部门" prop="manageDept"></el-table-column>
          <el-table-column label="点将形式" prop="djType"></el-table-column>
          <el-table-column label="培训类型" prop="trainType"></el-table-column>
          <el-table-column
            label="点将次数汇总"
            prop="djCount"
          ></el-table-column>
          <el-table-column
            label="预计点将收益"
            prop="estimateProfit"
          ></el-table-column>
          <el-table-column
            label="预计点将提成"
            prop="estimatePercent"
          ></el-table-column>
          <el-table-column
            label="预计差旅费"
            prop="estimateTravel"
          ></el-table-column>
          <el-table-column
            label="预计成本小计"
            prop="estimateCost"
          ></el-table-column>
          <el-table-column label="预计盈亏情况" prop="estimateProfitLoss">
            <template slot-scope="scope">
              <span
                :style="
                  scope.row.estimateProfitLoss &&
                  scope.row.estimateProfitLoss < 0
                    ? 'color: red;'
                    : ''
                "
              >
                {{ scope.row.estimateProfitLoss }}
              </span>
            </template>
          </el-table-column>
          <el-table-column
            label="实际点将收益"
            prop="actrualDjIncome"
          ></el-table-column>
          <el-table-column
            label="实际点将提成"
            prop="actrualDjPercent"
          ></el-table-column>
          <el-table-column
            label="实际差旅费"
            prop="actrualTravelCost"
          ></el-table-column>
          <el-table-column
            label="实际成本小计"
            prop="actrualCost"
          ></el-table-column>
          <el-table-column label="实际盈亏情况" prop="actrualProfitLoss">
            <template slot-scope="scope">
              <span
                :style="
                  scope.row.actrualProfitLoss && scope.row.actrualProfitLoss < 0
                    ? 'color: red;'
                    : ''
                "
              >
                {{ scope.row.actrualProfitLoss }}
              </span>
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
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
import Permission from "@/mixins/permission.js";

export default {
  name: "zzdjReport",
  mixins: [Permission],
  components: {},
  data() {
    return {
      fullscreenLoading: false,
      pagination: {
        page: 1,
        pageSize: 20,
        showTotal: true
      },
      departmentsList: [],
      tableData: [],
      curDepartment: "",
      curDjStyle: "",
      curTrainType: "",
      djDate: null,
      djStyles: [
        { key: "线上", name: "线上" },
        { key: "线下", name: "线下" },
        { key: "线上+线下", name: "线上+线下" }
      ],
      trainTypes: [
        { key: "计件类服务", name: "计件类服务" },
        { key: "提升类培训", name: "提升类培训" },
        { key: "点对点帮扶", name: "点对点帮扶" }
      ]
    };
  },
  props: ["businessLineId", "djType"],
  computed: {},
  watch: {
    djType: function(nval) {
      this.search(1);
    }
  },
  mounted() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.departmentsList = res["fwxmgl"];
    });
    this.search(1);
  },
  methods: {
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination.page = 1;
      }
      this.fullscreenLoading = true;
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      req
        .post("${portal}/assp/manufactureReport/v1/listProfit", pageBean)
        .then(response => {
          if (response.data) {
            this.tableData = response.data.rows || [];
            this.pagination.page = response.data.page;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
          }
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
        pageBean: { page: 1, pageSize: 0x7fffffff },
        querys: this.getQuerys()
      };
      this.$http
        .post(
          "${portal}/assp/manufactureReport/v1/exportProfit",
          pageBean,
          "blob"
        )
        .then(res => {
          if (res.status) {
            let blob = res.data;
            let anchor = document.createElement("a");
            anchor.download = `点将盈亏表.xlsx`;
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
    },
    getQuerys() {
      let list = [
        {
          property: "djsType",
          value: this.djType,
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      if (this.curDepartment) {
        list.push({
          property: "manageDeptId",
          value: this.curDepartment,
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.curDjStyle) {
        list.push({
          property: "djType",
          value: this.curDjStyle,
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.curTrainType) {
        list.push({
          property: "trainType",
          value: this.curTrainType,
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djDate) {
        list.push({
          property: "startTime",
          value: [this.djDate[0] + " 00:00:00", this.djDate[1] + " 23:59:59"],
          operation: "BETWEEN",
          relation: "AND"
        });
      }
      return list;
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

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
            <el-form-item label="课程名称">
              <el-input
                v-model="courseStr"
                clearable
                placeholder="请输入课程名称关键词搜索"
              ></el-input>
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
          <el-table-column label="课程名称" prop="courseName"></el-table-column>
          <el-table-column
            label="点将次数汇总"
            prop="djCount"
          ></el-table-column>
          <el-table-column
            label="预计点将收益"
            prop="estimateProfit"
          ></el-table-column>
          <el-table-column
            label="实际点将收益"
            prop="actrualDjIncome"
          ></el-table-column>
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
        total: 0,
        showTotal: true
      },
      departmentsList: [],
      tableData: [],
      curDepartment: "",
      courseStr: "",
      djDate: null
    };
  },
  props: ["businessLineId", "djType"],
  mounted() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.departmentsList = res["fwxmgl"];
    });
    this.search(1);
  },
  watch: {
    djType: function(nval) {
      this.search(1);
    }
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
        .post("${portal}/assp/manufactureReport/v1/listIncome", pageBean)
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
          "${portal}/assp/manufactureReport/v1/exportIncome",
          pageBean,
          "blob"
        )
        .then(res => {
          if (res.status) {
            let blob = res.data;
            let anchor = document.createElement("a");
            anchor.download = `点将收益表.xlsx`;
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
      if (this.courseStr) {
        list.push({
          property: "courseName",
          value: this.courseStr,
          operation: "LIKE",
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

<template>
  <div v-loading.fullscreen.lock="fullscreenLoading">
    <el-container style="margin: 0 auto">
      <el-header height="80px;">
        <div>
          <el-form inline label-position="right" size="mini">
            <el-form-item label="事业部">
              <ht-select
                v-model="businessOnlineId"
                style="width:200px;"
                :options="marketClassify"
                :props="{ key: 'businessLineId', value: 'businessLine' }"
                placeholder="全部事业部"
                @change="clickClassify"
                clearable
              />
            </el-form-item>
            <el-form-item>
              <el-input
                size="small"
                style="width: 300px"
                clearable
                placeholder="请输入模板名称搜索"
                prefix-icon="el-icon-search"
                v-model="queryStr"
                @keyup.enter.native="search(1)"
                ><el-button
                  slot="append"
                  @click="search(1)"
                  icon="el-icon-search"
                ></el-button
              ></el-input>
            </el-form-item>
            <el-form-item>
              <el-divider direction="vertical"></el-divider>
              <el-button
                icon="el-icon-plus"
                style="border-radius: 3px; marginLeft: 10px;"
                @click="handleCommand('add')"
                >添加</el-button
              >
              <el-button
                type="danger"
                icon="el-icon-delete"
                style="border-radius: 3px; marginLeft: 10px;"
                @click="handleCommand('delete')"
                >删除</el-button
              >
            </el-form-item>
          </el-form>
        </div>
      </el-header>
    </el-container>
    <el-main style="padding: 0 0 10px">
      <el-table
        :data="tableData"
        :style="{ height: `${tableMaxHeight}` + 'px', width: '100%' }"
        :max-height="tableMaxHeight"
        stripe
        border
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column type="index" width="50" label="序号" align="center" />
        <el-table-column
          prop="belongMarketClassifyName"
          label="事业部"
          align="center"
        >
          <template v-slot="{ row }">
            <el-link @click="handleCommand('edit', row)" type="primary">{{
              row.belongMarketClassifyName
            }}</el-link>
          </template>
        </el-table-column>
        <el-table-column
          prop="belongMarketClassify"
          label="事业部编码"
          align="center"
          width="100"
        />
        <el-table-column
          prop="mainTaskName"
          label="主流任务应用"
          align="center"
        />
        <el-table-column
          prop="mainTaskKey"
          label="主流任务应用key"
          align="center"
        />
        <el-table-column
          prop="mainDetailName"
          label="主流项目详情应用"
          align="center"
        />
        <el-table-column
          prop="mainDetailKey"
          label="主流项目详情应用key"
          align="center"
        />
        <el-table-column
          prop="sideTaskName"
          label="支流任务应用"
          align="center"
        />
        <el-table-column
          prop="sideTaskKey"
          label="支流任务应用key"
          align="center"
        />
        <el-table-column
          prop="sideDetailName"
          label="支流项目详情应用"
          align="center"
        />
        <el-table-column
          prop="sideDetailKey"
          label="支流项目详情应用key"
          align="center"
        />
      </el-table>
    </el-main>
    <el-footer height="50px">
      <el-row type="flex">
        <el-pagination
          small
          :disabled="fullscreenLoading"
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
    <BuildShopDialog
      ref="editDialog"
      :marketClassify="marketClassify"
      :refresh="search"
    />
  </div>
</template>
<script>
import req from "@/request.js";
import BuildShopDialog from "./BuildShopDialog.vue";
export default {
  components: { BuildShopDialog },
  data() {
    return {
      fullscreenLoading: false,
      marketClassify: [],
      tableData: [],
      businessOnlineId: "",
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      queryStr: "",
      tableMaxHeight: 400,
      multipleSelection: []
    };
  },
  watch: {},
  computed: {},
  mounted() {
    this.calcTableHeight();
    this.$root.$on("resize", () => {
      this.calcTableHeight(500);
    });
    req.get("${portal}/assp/flowSelect/v1/getAllDjTypeOrg").then(res => {
      if (res.data && res.data.status) {
        let businessLineList = [],
          idList = [];
        res.data.data.forEach(item => {
          if (idList.indexOf(item.businessLineId) == -1) {
            businessLineList.push(item);
            idList.push(item.businessLineId);
          }
        });
        this.marketClassify = businessLineList;
      }
    });
    this.search();
  },
  methods: {
    search(resetPage) {
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = {
        belongMarketClassify: this.businessOnlineId,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        searchKeyword: this.queryStr
      };
      req
        .post("${ssms}/projectTemplateApp/pageFindByCriteria", queryFilter)
        .then(res => {
          if (res && res.data && res.data.data) {
            this.tableData = res.data.data.records || [];
            this.pagination.page = res.data.data.current || 1;
            this.pagination.total = res.data.data.total || 0;
          } else {
            this.tableData = [];
            this.pagination.page = 1;
            this.pagination.total = 0;
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    clickClassify() {
      this.search(1);
    },
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.search(1);
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.search();
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    handleCommand(type, row) {
      if (type == "add") {
        this.handleAdd();
      } else if (type == "delete") {
        if (!this.multipleSelection || !this.multipleSelection.length) {
          this.$message.warning("未选中任何应用关系");
          return;
        }
        var that = this;
        this.$confirm("是否确认删除？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            that.handleDelete();
          })
          .catch(() => {});
      } else if (type == "edit") {
        this.handleEdit(row);
      }
    },
    handleAdd() {
      this.$refs.editDialog.openDialog();
    },
    handleDelete() {
      this.fullscreenLoading = true;
      var ids = this.multipleSelection.map(item => {
        return item.id;
      });
      req
        .post("${ssms}/projectTemplateApp/delete", ids)
        .then(res => {
          if (res && res.data) {
            if (res.data.status) {
              this.$message.success(res.data.message || "删除成功");
              this.search();
            } else {
              this.$message.error(res.data.message || "删除失败");
            }
          } else {
            this.$message.error("删除失败");
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    handleEdit(row) {
      this.$refs.editDialog.openDialog(row);
    },
    calcTableHeight(delay) {
      // 动态计算表格的高度，自适应当前容器
      setTimeout(() => {
        this.tableMaxHeight = document.body.clientHeight - 210;
      }, delay || 0);
    }
  }
};
</script>
<style scoped>
ul {
  padding: 0px;
  margin: 0px;
}

li {
  list-style-type: none;
}
.fullheight ::v-deep .el-form-item__error {
  width: 30px;
  top: 7px;
  left: auto;
  text-align: right;
}
.identity-item-bottom {
  margin-bottom: 5px;
}

.identity-input-width .inputs {
  width: 100%;
}
.el-form-item--small.el-form-item {
  margin-bottom: 0;
  margin-right: 20px;
}
</style>

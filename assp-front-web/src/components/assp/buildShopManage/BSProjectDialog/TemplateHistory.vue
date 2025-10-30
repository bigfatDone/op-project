<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="操作记录"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    width="800px"
  >
    <el-container>
      <el-main>
        <el-table
          v-loading="loading"
          :data="dialogData"
          ref="orgTable"
          stripe
          border
          :height="510"
          class="org-table"
          size="medium"
          style="width: 100%;margin-top: 30px;"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="creator"
            label="操作人"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="createDt"
            label="操作时间"
          >
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer>
        <el-row type="flex" justify="end" style="padding-top:15px;">
          <el-pagination
            small
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </el-dialog>
</template>
<script>
import req from "@/request.js";

export default {
  props: {},
  data() {
    return {
      dialogVisible: false,
      loading: false,
      dialogData: [],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      businessId: null
    };
  },
  methods: {
    openPage(businessId) {
      this.businessId = businessId;
      this.pagination = {
        page: 1,
        pageSize: 20,
        total: 0
      };
      this.dialogData = [];
      this.getAllData();
      this.dialogVisible = true;
    },
    getAllData() {
      this.loading = true;
      let pageBean = {
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        businessId: this.businessId
      };
      req
        .post("${ssms}/ProjectOperationLog/queryLog", pageBean)
        .then(response => {
          if (
            response &&
            response.data &&
            response.data.data &&
            response.data.data.records
          ) {
            var data = response.data.data;
            this.dialogData = data.records;
            this.pagination = {
              page: data.current,
              pageSize: data.size,
              total: data.total
            };
          } else {
            this.dialogData = [];
            this.pagination = {
              page: 1,
              pageSize: this.pagination.pageSize,
              total: 0
            };
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleSizeChange(pageSize) {
      this.pagination.pageSize = pageSize;
      this.pagination.page = 1;
      this.getAllData();
    },
    handleCurrentChange(page) {
      this.pagination.page = page;
      this.getAllData();
    },
    dialogCancel() {
      this.dialogData = [];
      this.pagination = {
        page: 1,
        pageSize: 20,
        total: 0
      };
      this.dialogVisible = false;
    }
  }
};
</script>
<style lang="stylus" scoped>
.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.left-aside {
  border-right: 1px solid #eee;
  padding: 10px;
}
.middle-header {
  height: 52px !important;
}

.org-table {
  width: 100%;
}

.right-aside {
  border-left: 1px solid #eee;
}

.select-aside {
  border-left: 1px solid #eee;
}

.select-header {
  border-bottom: 1px solid #eee;
  height: 52px !important;
}

.select-header > span {
  padding: 10px 0;
  line-height: 53px;
}

.select-tree-div {
  height: 500px;
  overflow-y: auto;
}

>>> .el-dialog {
  margin-top: 8vh !important;
}

>>> .el-dialog__body {
  padding: 0;
}

>>> .el-card__header {
  padding: 10px;
}

>>> .el-card__body {
  padding: 10px;
}

.org-find-card >>> .el-card__header {
  background: #F5F7FA;
}

>>> .el-main {
  padding: 0 20px !important;
}

.button-group {
  width: 70px;
  height: 170px;
  margin: 0px auto;
  position: relative;
  top: 50%;
  -webkit-transform: translateY(-50%);
  -moz-transform: translateY(-50%);
  -ms-transform: translateY(-50%);
  -o-transform: translateY(-50%);
  transform: translateY(-50%);
}

.button-group > button {
  display: block;
  margin: 8px 0;
}
</style>

<template>
  <div
    class="el-select"
    style="width: 100%; min-width:180px;"
    @click="showDialog"
  >
    <div
      ref="tagSpans"
      style="width: calc(100% - 25px);"
      class="el-select__tags"
    >
      <span>
        <span
          class="el-tag el-tag--info el-tag--small"
          @click.stop
          v-for="(item, index) in selectData"
          :key="index"
        >
          <span class="el-select__tags-text">{{ item.name }}</span>
        </span>
      </span>
    </div>
    <div class="el-input el-input--suffix">
      <input
        ref="inputEl"
        type="text"
        autocomplete="off"
        class="el-input__inner"
        readonly="readonly"
        placeholder="请输入内容"
      />
      <span class="el-input__suffix">
        <span class="el-input__suffix-inner">
          <i class="el-input__icon icon-department" style="fontSize: 17px"></i>
        </span>
      </span>
    </div>
    <el-dialog
      title="选择商场人员"
      :visible.sync="dialogVisible"
      width="1340px"
      height="80%"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="true"
    >
      <el-container>
        <el-container>
          <el-main>
            <el-form inline label-position="right" size="mini">
              <div class="search_input_warp">
                <div>
                  <el-input
                    size="small"
                    clearable
                    placeholder="组织编码必填"
                    prefix-icon="el-icon-search"
                    v-model="queryStr.orgNo"
                    @keyup.enter.native="search"
                  ></el-input>
                </div>
                <div>
                  <el-input
                    size="small"
                    clearable
                    placeholder="姓名"
                    prefix-icon="el-icon-search"
                    v-model="queryStr.searchUserName"
                    @keyup.enter.native="search"
                  ></el-input>
                </div>
                <div>
                  <el-input
                    size="small"
                    clearable
                    placeholder="账号"
                    prefix-icon="el-icon-search"
                    v-model="queryStr.userAccount"
                    @keyup.enter.native="search"
                  ></el-input>
                </div>
                <el-button
                  size="small"
                  icon="el-icon-search"
                  @click="search"
                  type="primary"
                  >查询
                </el-button>
              </div>
            </el-form>
            <el-table
              :data="tableData"
              v-loading.fullscreen.lock="loading"
              stripe
              border
              height="420"
            >
              <el-table-column
                align="center"
                type="index"
                label="序号"
                width="50"
              />
              <el-table-column align="center" prop="name" label="姓名" />
              <el-table-column align="center" prop="orgNo" label="组织编码" />
              <el-table-column align="center" prop="account" label="账号" />
              <el-table-column align="center" prop="orgName" label="商场名称" />
              <el-table-column align="center" prop="mobile" label="手机号码" />
              <el-table-column
                align="center"
                prop="departmentName"
                label="部门"
              />
              <el-table-column
                align="center"
                prop="positionName"
                label="岗位"
              />
              <el-table-column align="center" prop="" label="操作">
                <template slot-scope="scope">
                  <el-button size="mini" @click="choUser(scope.row)"
                    >选择</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <el-footer height="50px" style="margin-top: 10px">
              <el-row type="flex" justify="end">
                <el-pagination
                  small
                  :disabled="loading"
                  @current-change="handleCurrentChange"
                  :current-page="pagination.page"
                  :page-size="pagination.pageSize"
                  layout="total, prev, pager, next"
                  :total="pagination.total"
                ></el-pagination>
              </el-row>
              <el-row> </el-row>
            </el-footer>
            <span slot="footer" class="dialog-footer"> </span>
          </el-main>
          <el-footer>
            <el-button size="small" type="primary" @click="handleDialogConfirm"
              >确 认</el-button
            >
            <el-button size="small" @click="handleDialogCancel"
              >取 消</el-button
            >
          </el-footer>
        </el-container>
        <el-aside width="200px">
          <el-header>已选择用户</el-header>
          <el-checkbox-group v-model="checkedselectData">
            <el-checkbox
              style="display: block; margin: 0 0 0 30px"
              v-for="item in selectData"
              :label="item.id"
              >{{ item.name }}</el-checkbox
            >
          </el-checkbox-group>
        </el-aside>
      </el-container>
    </el-dialog>
  </div>
</template>

<script>
import req from "@/request";

export default {
  name: "EipMarketUserSelector",
  data() {
    return {
      inputWriteable: false,
      selectData: [],
      selectUserProps: {
        label: "name"
      },
      dialogVisible: false,
      loading: false,
      queryStr: {
        orgNo: "",
        searchUserName: "",
        userAccount: ""
      },
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      tableData: [],
      checkedselectData: [],
      finalSelectData: []
    };
  },
  methods: {
    showDialog() {
      this.selectData = [];
      this.dialogVisible = true;
      this.queryStr = {
        orgNo: "",
        searchUserName: "",
        userAccount: ""
      };
      this.pagination = {
        page: 1,
        pageSize: this.pagination.pageSize,
        total: 0
      };
      this.tableData = [];
    },
    handleDialogConfirm() {
      this.finalSelectData = [];
      const checkedselectData = new Set(this.checkedselectData);
      checkedselectData.forEach(item => {
        this.selectData.forEach(it => {
          if (it.id === item) {
            this.finalSelectData.push(it);
          }
        });
      });
      this.dialogVisible = false;
      this.$emit("onMarketDjsConfirm", this.finalSelectData);
    },
    handleClose(done) {
      this.dialogVisible = false;
      done && done();
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    handleSizeChange: function(size) {
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      this.pagination.page = currentPage;
      this.search(1);
    },
    search(num) {
      if (!this.queryStr.orgNo) {
        this.$message.warning("请输入组织编码");
        return;
      }
      if (!num || num != 1) this.pagination.page = 1;
      this.loading = true;
      var data = {
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        userStatus: 1,
        orgType: "AGENT"
      };
      for (let key in this.queryStr) {
        if (this.queryStr[key]) {
          data[key] = this.queryStr[key];
        }
      }
      req
        .post(
          `${window.context.ucenterapi}/internal/user/getOrgUserPageListByOrgConToPost`,
          data
        )
        .then(res => {
          if (res && res.data && res.data.data) {
            var resData = res.data.data;
            this.pagination = {
              page: resData.current,
              pageSize: resData.size,
              total: resData.total
            };
            this.tableData = resData.records || [];
          } else {
            this.tableData = [];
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
    choUser(data) {
      const selectObj = this.selectData.find(x => x.id === data.id);
      data.checked = true;
      if (!selectObj) {
        this.selectData.push(data);
        this.checkedselectData.push(data.id);
      }
    }
  }
};
</script>

<style lang="stylus" scoped>
.inputs {
  display: block;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

>>> .el-dialog__header {
  background: #F8F8F8;
  padding: 10px 20px;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}

>>> .el-dialog__title {
  font-size: 15px;
  color: #333;
}

>>> .el-dialog__headerbtn {
  top: 14px;
}

>>> .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 10px;
}

>>> .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-scrollbar__wrap {
  overflow-x: hidden;
}

>>> .el-collapse-item__wrap {
  height: calc(100% -500px);
}
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(1),
.no-move-btn ::v-deep .right-aside .button-group button:nth-child(2) {
  display: none;
}
.search_input_warp {
  margin-bottom: 20px;
  width: 100%;
  > div {
    display: inline-block;
    width: 220px;
    margin-right: 10px;
  }
}
>>> .el-dialog__header {
  background: #F8F8F8;
  padding: 10px 20px;
  height: 24px;
  line-height: 24px;
  border-bottom: 1px solid #eee;
  border-radius: 2px 2px 0 0;
}

>>> .el-dialog__title {
  font-size: 15px;
  color: #333;
}

>>> .el-dialog__headerbtn {
  top: 14px;
}

>>> .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 0px;
}

>>> .el-main {
  padding-top: 0;
  padding-bottom: 0;
}

>>> .el-scrollbar__wrap {
  overflow-x: hidden;
  margin-bottom: 0px;
}
</style>

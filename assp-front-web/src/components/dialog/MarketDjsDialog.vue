<template>
  <div class="inputs">
    <el-dialog
      title="选择商场人员"
      :visible.sync="dialogVisible"
      width="1040px"
      height="80%"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
      :destroy-on-close="destroyOnClose"
    >
      <el-form inline label-position="right" size="mini">
        <EipDjRelatSelector
          v-if="!isStepDialog"
          ref="relatSelector"
          v-model="selectData"
          :getDataType="[1, 1]"
          :defaultShow="2"
          :classifyList="classifyList"
        ></EipDjRelatSelector>
        <div class="search_input_warp">
          <div v-if="!isStepDialog">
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
          type="index"
          sortable
          width="50"
          align="center"
          label="序号"
        ></el-table-column>
        <el-table-column align="center" prop="name" label="姓名" />
        <el-table-column align="center" prop="orgNo" label="组织编码" />
        <el-table-column align="center" prop="account" label="账号" />
        <el-table-column align="center" prop="orgName" label="商场名称" />
        <el-table-column align="center" prop="mobile" label="手机号码" />
        <el-table-column align="center" prop="departmentName" label="部门" />
        <el-table-column align="center" prop="positionName" label="岗位" />
        <el-table-column align="center" prop="" label="操作">
          <template slot-scope="scope">
            <el-button size="mini" @click="choUser(scope.row)">选择</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-footer height="50px" style="margin-top: 10px">
        <el-row type="flex" justify="end">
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
        </el-row>
      </el-footer>
      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import req from "@/request.js";
import EipDjRelatSelector from "@/components/eipControl/EipDjRelatSelector.vue";
export default {
  name: "market-djs-dialog",
  props: {
    isStepDialog: Boolean,
    djAuthorityList: Array,
    marketClassify: Array,
    defaultValue: Object,
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: true
    }
  },
  components: { EipDjRelatSelector },
  data() {
    return {
      selectData: {
        businessOnlineId: "",
        djType: ""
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
      tableData: []
    };
  },
  computed: {
    classifyList() {
      if (!this.marketClassify || !this.djAuthorityList) return [];
      let djAuthorityList = [];
      this.djAuthorityList.forEach(item => {
        if (item.marketDjsManager == "1" && item.djsAdd === "1") {
          djAuthorityList.push(item);
        }
      });
      if (!djAuthorityList.length) return [];
      let classifyList = [];
      this.marketClassify.forEach(item => {
        let djTypeList = [];
        djAuthorityList.forEach(obj => {
          if (item.businessLineId == obj.businessLineId) {
            djTypeList.push(obj);
          }
        });
        if (djTypeList.length) {
          let curTypeList = [];
          item.djTypeList.forEach(_ => {
            for (let i = 0; i < djTypeList.length; i++) {
              if (_.djType == djTypeList[i].djType) {
                curTypeList.push(_);
                break;
              }
            }
          });
          if (curTypeList.length) {
            classifyList.push({ ...item });
            classifyList[classifyList.length - 1].djTypeList = curTypeList;
          }
        }
      });
      return classifyList;
    }
  },
  watch: {
    defaultValue(newVal) {
      this.$nextTick(() => {
        this.selectData = {
          businessOnlineId: newVal.businessLineId,
          djType: newVal.djType
        };
      });
    }
  },
  methods: {
    showDialog(orgNo) {
      this.dialogVisible = true;
      this.queryStr = {
        orgNo: orgNo || "",
        searchUserName: "",
        userAccount: ""
      };
      this.pagination = {
        page: 1,
        pageSize: this.pagination.pageSize,
        total: 0
      };
      this.tableData = [];
      // this.search();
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
        pageNum: this.pagination.page,
        pageSize: this.pagination.pageSize,
        status: 1,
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
      let relatSele = this.isStepDialog
        ? null
        : this.$refs.relatSelector.getSelectData();
      this.$emit(
        "onMarketDjsConfirm",
        data,
        relatSele,
        this.handleDialogCancel
      );
    }
  }
};
</script>
<style lang="stylus" scoped>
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

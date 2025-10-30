<template>
  <div class="inputs">
    <el-dialog
      :title="'选择点将师'"
      :visible.sync="dialogVisible"
      width="1040px"
      height="80%"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
      :destroy-on-close="destroyOnClose"
    >
      <el-container>
        <el-aside width="350px" class="left-aside">
          <el-card class="box-card org-find-card" shadow="never">
            <el-scrollbar style="height:90%">
              <ht-tree
                style="height:525px;width:300px;"
                :data="orgs"
                :default-expand-all="false"
                :highlight-current="true"
                :props="{ children: 'children', label: 'name', isLeaf: 'leaf' }"
                node-key="id"
                :default-expanded-keys="defaultExpandedKeys"
                ref="tree"
                class="org-tree"
                @node-click="handleNodeClick"
              ></ht-tree>
            </el-scrollbar>
          </el-card>
        </el-aside>
        <el-container>
          <el-header
            class="middle-header"
            style="height: 60px;margin-top:-20px;padding-right:0;"
          >
            <div style="padding: 10px 0">
              <el-form
                class="search-panel"
                :inline="true"
                label-position="right"
                size="small"
              >
                <el-form-item>
                  <el-input
                    size="small"
                    style="width:120px"
                    clearable
                    @clear="clear"
                    placeholder="姓名查询"
                    prefix-icon="el-icon-search"
                    @keyup.enter.native="search"
                    v-model="searchWord"
                  ></el-input>
                </el-form-item>
                <el-form-item>
                  <el-input
                    size="small"
                    style="width:120px"
                    clearable
                    @clear="clear"
                    placeholder="工号查询"
                    prefix-icon="el-icon-search"
                    @keyup.enter.native="search"
                    v-model="searchUserNo"
                  ></el-input>
                </el-form-item>
                <el-form-item>
                  <el-button
                    style="margin-left: 0px"
                    size="small"
                    type="primary"
                    icon="el-icon-search"
                    @click="search"
                    :disabled="loading"
                    >查询</el-button
                  >
                </el-form-item>
                <el-form-item v-if="addDjs" style="margin-right: 0;">
                  <el-select
                    v-model="form.businessOnlineId"
                    placeholder="请选择事业部"
                    style="width:135px; marginRight: 10px;"
                    :disabled="businessDisabled"
                  >
                    <el-option
                      v-for="(item, index) in businessLineList"
                      :key="index"
                      :value="item.businessLineId"
                      :label="item.businessLine"
                      @click.native="
                        changeBusinessLine(item.businessLine, index)
                      "
                    ></el-option>
                  </el-select>
                  <el-select
                    v-model="form.djType"
                    placeholder="请选择点将类型"
                    style="width:140px"
                    :disabled="djTypeDisabled"
                  >
                    <el-option
                      v-for="item in djTypeList"
                      :key="item.djType"
                      :value="item.djType"
                      :label="item.djTypeName"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item v-else>
                  <HtSelectDic
                    style="width:150px"
                    v-model="pointWillType"
                    dickey="djlx"
                    placeholder="请选择点将类型"
                  ></HtSelectDic>
                </el-form-item>
              </el-form>
            </div>
          </el-header>
          <el-main style="padding:0">
            <el-table
              :data="data"
              v-loading="loading"
              ref="selectorTable"
              stripe
              border
              height="490"
              :highlight-current-row="single"
              class="selector-table"
              size="small"
            >
              <el-table-column
                type="selection"
                align="center"
                width="45"
                v-if="!this.single"
              ></el-table-column>
              <el-table-column
                type="index"
                width="60"
                align="center"
                label="序号"
              ></el-table-column>
              <el-table-column
                width="120"
                align="center"
                label="工号"
                prop="account"
              ></el-table-column>
              <el-table-column
                width="120"
                align="center"
                label="姓名"
                prop="name"
              ></el-table-column>
              <el-table-column
                width="120"
                align="center"
                label="职位名称"
                prop="positionName"
              ></el-table-column>
              <el-table-column label="操作">
                <template slot-scope="scope">
                  <el-button
                    size="mini"
                    @click="handleDialogSure(scope.$index, scope.row)"
                    >选择</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </el-main>
          <el-footer height="50px">
            <el-row type="flex" justify="end">
              <el-pagination
                small
                :disabled="loading"
                @size-change="handleSizeChange"
                @current-change="handleCurrentChange"
                :current-page="pagination.page"
                :page-sizes="[10, 50, 100, 200, 300]"
                :page-size="pagination.pageSize"
                :pager-count="11"
                layout="total, sizes, prev, pager, next, jumper"
                :total="pagination.total"
              ></el-pagination>
            </el-row>
          </el-footer>
        </el-container>
      </el-container>

      <span slot="footer" class="dialog-footer">
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import utils from "@/utils.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
export default {
  name: "uc-point-will-dialog",
  props: {
    addDjs: {
      type: Boolean,
      default: false
    },
    marketClassify: Array,
    value: String,
    single: {
      type: Boolean,
      default: false
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    }
  },
  components: { HtSelectDic },
  data() {
    return {
      inputName: null,
      searchWord: null,
      searchUserNo: null,
      selectors: [],
      dialogVisible: false,
      loading: false,
      defaultExpandedKeys: ["-1"],
      orgs: [],
      data: [],
      departmentIdList: [],
      pointWillType: null,
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0
      },
      businessLineList: [],
      djTypeList: [],
      form: { businessOnlineId: "", djType: "", businessOnlineName: "" }
    };
  },
  watch: {},
  computed: {
    businessDisabled: function() {
      return !this.businessLineList || this.businessLineList.length < 2;
    },
    djTypeDisabled: function() {
      return (
        this.businessDisabled &&
        (!this.djTypeList || this.djTypeList.length < 2)
      );
    }
  },
  methods: {
    showDialog(curMarketClassify) {
      this.dialogVisible = true;
      if (this.addDjs) this.departmentIdList = [];
      this.loadOrgTree();
      this.loadUserData();
      if (!this.addDjs) return;
      if (!this.businessLineList.length) {
        this.businessLineList = this.marketClassify;
      }
      if (this.marketClassify.length == 1) {
        this.djTypeList = this.marketClassify[0].djTypeList;
        this.form = {
          businessOnlineId: this.marketClassify[0].businessLineId,
          djType:
            this.marketClassify[0].djTypeList.length == 1
              ? this.marketClassify[0].djTypeList[0].djType
              : curMarketClassify.djType,
          businessOnlineName: this.marketClassify[0].businessLine
        };
      } else {
        if (curMarketClassify.businessIndex != -1) {
          this.djTypeList = this.marketClassify[
            curMarketClassify.businessIndex
          ].djTypeList;
        }
        this.form = {
          businessOnlineId: curMarketClassify.businessLineId,
          djType: curMarketClassify.djType,
          businessOnlineName: curMarketClassify.businessLine
        };
      }
    },
    changeBusinessLine(value, index) {
      this.form.businessOnlineName = value;
      this.form.djType = "";
      this.djTypeList = this.businessLineList[index].djTypeList;
    },
    handleClose(done) {
      this.dialogVisible = false;
      done && done();
    },
    handleDialogSure(index, row) {
      if (this.addDjs) {
        if (!this.form.businessOnlineId) {
          this.$message.warning("请选择事业部");
          return;
        }
        if (!this.form.djType) {
          this.$message.warning("请选择点将类型");
          return;
        }
        row.djType = this.form.djType;
        row.businessLineId = this.form.businessOnlineId;
        row.businessLine = this.form.businessOnlineName;
        row.djsType = 0;
      } else {
        if (!this.pointWillType) {
          this.$message.warning("请选择点将类型");
          return;
        }
        row.pointWillType = this.pointWillType;
      }
      this.$emit("onConfirm", row);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
    },
    load(param, cb) {
      this.$emit("load", param, cb);
    },
    getChildrenIds(data) {
      if (data.children) {
        // data.children.forEach(element => {
        //   this.departmentIdList.push(element.id);
        //   this.getChildrenIds(element);
        // });
      }
    },
    handleNodeClick(data) {
      this.departmentIdList = [data.id];
      this.getChildrenIds(data);
      this.loadUserData();
    },
    loadUserData() {
      if (this.departmentIdList.length == 0 && this.orgs.length == 0) {
        return;
      }
      if (this.departmentIdList.length == 0 && this.orgs.length > 0) {
        this.getChildrenIds(this.orgs[0]);
      }

      let _params = {
        orgId: "1",
        searchUserNo: this.searchUserNo,
        searchUserName: this.searchWord,
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize,
        excludeUserNoList: ["op.00001", "op.00016"]
      };

      if (
        this.departmentIdList.length > 0 &&
        this.departmentIdList[0] != "-1"
      ) {
        _params.regexpDepartmentId = this.departmentIdList[0];
      }
      this.$http
        .post("${ucenterapi}/internal/user/getUserPageListByConToPost", _params)
        .then(resp => {
          let result = resp.data.data;
          if (result) {
            this.data = result.records;
            this.pagination.page = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
          }
        });
    },
    reset() {
      this.$emit("reset");
    },
    handleSizeChange(size) {
      this.pagination.pageSize = size;
      this.loadUserData();
    },
    handleCurrentChange(currentPage) {
      this.pagination.page = currentPage;
      this.loadUserData();
    },
    loadOrgTree() {
      this.loading = true;
      this.$http
        .post("${ucenterapi}/internal/org/getOrganizationalStructureList", {
          orgType: "OPPEIN",
          type: "department"
        })
        .then(rep => {
          let departmentList = utils.tile2nest(
            rep.data.data.departmentList,
            "id",
            "superiorId",
            "children"
          );
          this.orgs = [
            {
              name: "欧派家居集团",
              id: "-1",
              superiorId: "-1",
              children: departmentList
            }
          ];
          this.loading = false;
          this.loadUserData();
        })
        .catch(function(error) {});
    },
    search() {
      this.loadUserData();
    },
    clear() {}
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
  margin-bottom: 0px;
}
</style>

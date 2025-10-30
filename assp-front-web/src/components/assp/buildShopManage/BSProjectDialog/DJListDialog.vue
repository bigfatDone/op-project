<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="选择点将单"
    :close-on-click-modal="false"
    :before-close="dialogCancel"
    append-to-body
    destroy-on-close
    width="1080px"
  >
    <el-container>
      <el-header class="middle-header">
        <el-input
          size="small"
          style="width:360px;padding: 10px 0;margin-right:10px"
          clearable
          placeholder="请输入店面名称/门店编码/点将编号"
          prefix-icon="el-icon-search"
          v-model="queryStr"
          @keyup.enter.native="searchEnterFun"
        ></el-input>
        <el-button
          style="margin-left: 20px"
          size="small"
          type="primary"
          icon="el-icon-search"
          @click="handleCurrentChange(1)"
          >查询</el-button
        >
        <el-button size="small" icon="el-icon-refresh" @click="reset"
          >重置</el-button
        >
      </el-header>
      <el-main>
        <el-table
          v-loading="loading"
          :data="dialogData"
          ref="orgTable"
          stripe
          border
          :height="510"
          @row-click="orgRowClick"
          class="org-table"
          size="medium"
          style="width: 100%"
        >
          <el-table-column align="center" width="50">
            <template slot-scope="scope">
              <!-- class="textRadio" -->
              <el-radio
                :label="scope.$index"
                v-model="choIndex"
                class="textRadio"
                >&nbsp;
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            prop="bpmProInstId"
            label="点将编号"
          />
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[0]"
            label="标题"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[1]"
            label="组织编码"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[2]"
            label="店面名称"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[3]"
            label="门店编码"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[4]"
            label="点将面积(㎡)"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[5]"
            label="整改类型"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[6]"
            label="店面类型"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            v-if="tableAttr[7]"
            :prop="tableAttr[7]"
            label="店面渠道"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            v-if="tableAttr[8]"
            :prop="tableAttr[8]"
            label="卖场类型"
            style="width: 100%"
          >
          </el-table-column>
          <el-table-column
            :show-overflow-tooltip="true"
            :prop="tableAttr[9]"
            label="点将师职称"
            style="width: 100%"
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
    <span slot="footer" class="dialog-footer" style="text-align: center">
      <el-button size="small" type="primary" @click="dialogConfirm"
        >确认</el-button
      >
      <el-button size="small" @click="dialogCancel">取 消</el-button>
    </span>
  </el-dialog>
</template>
<script>
import req from "@/request.js";

export default {
  props: {},
  data() {
    return {
      dialogVisible: false,
      title: "",
      loading: false,
      dialogData: [],
      choData: {},
      backCall: null,
      choIndex: -1,
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      tableAttr: [],
      searchInputKey: [],
      queryStr: "",
      searchData: null
    };
  },
  methods: {
    openPage(data, choData, backCall) {
      this.backCall = backCall;
      this.choData = choData;
      this.searchData = data;
      if (!data.businessOnlineId) {
        this.$message.warning("未选择所属事业部");
        return;
      }
      this.getTableAttr(data.businessOnlineId);
      this.pagination = {
        page: 1,
        pageSize: 20,
        total: 0
      };
      this.dialogData = [];
      this.getAllData();
      this.dialogVisible = true;
    },
    getTableAttr(key) {
      const allTableAttr = {
        "OP-YG0": [
          "bpmProInstSubject",
          "orgId",
          "storeName",
          "string11",
          "djArea",
          "changeType",
          "storeCategory",
          "shopChannel",
          "string1",
          "jobLevelValue"
        ],
        "OP-MM0": [
          "bpmProInstSubject",
          "orgId",
          "shopName",
          "string11",
          "checkArea",
          "decorateType",
          "shopType",
          "",
          "",
          "jobLevel"
        ],
        "OP-CG0": [
          "bpmProInstSubject",
          "orgId",
          "storeName",
          "ucStoreNo",
          "totalAreaOfDecoration",
          "decorationType",
          "storeType",
          "",
          "",
          "jobLevelValue"
        ]
      };
      const allSearchInputKey = {
        "OP-YG0": ["store_name_", "bb.string11"],
        "OP-MM0": ["shop_name", "bb.string11"],
        "OP-CG0": ["store_name_", "uc_store_no_"]
      };
      this.searchInputKey =
        allSearchInputKey[key] || allSearchInputKey["OP-YG0"];
      this.tableAttr = allTableAttr[key] || allTableAttr["OP-YG0"];
    },
    getAllData() {
      this.loading = true;
      let pageBean = { pageBean: this.pagination, querys: this.getQuerys() };
      req
        .post("${portal}/assp/djApplyBase/v1/listJson", pageBean)
        .then(response => {
          if (response && response.data && response.data.rows) {
            this.dialogData = response.data.rows;
            this.pagination = {
              page: response.data.page,
              pageSize: response.data.pageSize,
              total: response.data.total
            };
            this.choIndex = this.indexArray(this.dialogData, this.choData);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getQuerys() {
      var list = [];
      list.push({
        property: "status",
        value: "",
        group: "main",
        operation: "NOTNULL",
        relation: "AND"
      });
      for (var key in this.searchData) {
        list.push({
          property: key,
          value: this.searchData[key],
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        let searchScope = [
          this.searchInputKey[0], //店面名称
          this.searchInputKey[1] //店面编码
        ];
        searchScope.map(property => {
          list.push({
            property,
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          });
        });
        list.push({
          property: "inst.ID_",
          value: this.queryStr,
          operation: "LIKE",
          group: "queryStr",
          relation: "OR"
        });
      }
      list.push({
        property: "manual_create",
        value: "0",
        group: "main",
        operation: "NOT_EQUAL_OR_NULL",
        relation: "AND"
      });
      list.push({
        property: "djsType",
        value: "ZSSJDJ",
        group: "main",
        operation: "EQUAL",
        relation: "AND"
      });
      return list;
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
    //回车查询
    searchEnterFun: function(e) {
      var keyCode = window.event ? e.keyCode : e.which;
      if (keyCode == 13) {
        this.handleCurrentChange(1);
      }
    },
    //重置
    reset() {
      this.queryStr = "";
      this.handleCurrentChange(1);
    },
    orgRowClick(row, column, event) {
      this.choData = row;
      this.choIndex = this.indexArray(this.dialogData, row);
    },
    indexArray(array, item) {
      if (array.length == 0) {
        return -1;
      }
      for (let i = 0; i < array.length; i++) {
        if (array[i].id == item.id) {
          return i;
        }
      }
      return -1;
    },
    dialogConfirm() {
      if (!this.choData || !this.choData.id) {
        this.$message.warning("未选中点将单！");
        return;
      }
      const loading = this.$loading();
      var updateAttr = {
        projectTemplateId: "1637625495596507137",
        relatedProcessType: "ZSSJDJ",
        relatedProcessBizId: this.choData.bpmProInstId,
        manualCreate: true
      };
      req
        .post("${ssms}/projectInstance/djInstCheck", updateAttr)
        .then(res => {
          if (res && res.data && res.data.status) {
            if (res.data.data) {
              this.backCall && this.backCall(this.choData);
              this.dialogVisible = false;
            } else {
              this.$message.warning("该点将单已有建店任务，请重新选择！");
            }
          } else {
            this.$message.warning(res.data.message || "请求失败，请重新尝试！");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    dialogCancel() {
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

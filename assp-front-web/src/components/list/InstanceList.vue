<template>
  <div>
    <el-row class="querySlor">
      <div class="query-wrap">
        <div class="left">
          <el-checkbox
            v-model="selectedDataChecked"
            :disabled="!selectedData.length"
            >已选({{ selectedData.length }})</el-checkbox
          >
        </div>
        <div class="right">
          <el-select
            v-model="query.classifyCode"
            size="mini"
            clearable
            filterable
            placeholder="所属事业部"
            class="mr1"
          >
            <el-option
              v-for="item in orgBelongMarketClassifys"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-select
            v-model="query.taskStatus"
            size="mini"
            clearable
            placeholder="任务状态"
            class="mr1"
          >
            <el-option
              v-for="item in statusList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            >
            </el-option>
          </el-select>
          <el-input
            size="mini"
            style="width:200px"
            clearable
            placeholder="输入编号/标题/商场名称/参与人员等关键词"
            v-model="query.searchKeyWord"
            class="input-with-select mr1"
          >
          </el-input>
          <el-button icon="el-icon-search" @click="loadData(true)" size="mini"
            >查询</el-button
          >
        </div>
      </div>
    </el-row>
    <el-table
      ref="multipleTable"
      :data="data"
      :height="500"
      v-loading="fullscreenLoading"
      size="mini"
      style="width: 100%"
      :row-key="getRowKeys"
      @select-all="handleSelectionChange"
      @select="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" :reserve-selection="true">
      </el-table-column>
      <el-table-column type="index" width="50"> </el-table-column>
      <template v-for="col in tableHead">
        <el-table-column
          v-if="col.value === '任务状态'"
          :key="col.key"
          :prop="col.key"
          :label="col.value"
          :width="col.width"
        >
          <template slot-scope="scope">
            {{ scope.row[col.key] == 1 ? "已发起" : "未发起" }}</template
          >
        </el-table-column>
        <el-table-column
          v-else
          :key="col.key"
          :prop="col.key"
          :label="col.value"
          :width="col.width"
        >
        </el-table-column>
      </template>
    </el-table>
    <div class="block">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="query.pageNum"
        :page-sizes="[10, 20, 50, 100, 500]"
        :page-size="query.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="query.total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import req from "@/request.js";
import { Base64 } from "js-base64";
import utils from "@/hotent-ui-util.js";
// import utils from "@/utils";
import Permission from "@/mixins/permission.js";
export default {
  name: "instance-list",
  mixins: [Permission],
  props: {
    value: [String, Array]
  },
  components: {},
  data() {
    return {
      fullscreenLoading: false,
      orgBelongMarketClassifys: [],
      statusList: [
        {
          label: "已发起",
          value: 1
        },
        {
          label: "未发起",
          value: 0
        }
      ],
      portal: req.getContext().portal,
      data: [],
      selectedDataChecked: false,
      selectedData: [],
      // curSelectedRowIds: [],
      tableHead: [
        { key: "instSubject", value: "标题" },
        { key: "instId", value: "流程编号", width: 180 },
        { key: "taskStatus", value: "任务状态", width: 90 },
        { key: "orgName", value: "申请商场", width: 120 },
        { key: "orgNo", value: "商场组织编码", width: 110 },
        { key: "classifyName", value: "所属事业部", width: 120 },
        { key: "instEndTime", value: "填报完成时间", width: 150 }
      ],
      query: {
        pageSize: 20,
        pageNum: 1,
        total: 0,
        activityType: 1,
        classifyCode: "", // 所属事业部
        taskStatus: "", // 任务状态
        searchKeyWord: "" // 关键字搜索
      }
    };
  },
  computed: {
    curSelectedRowIds() {
      return this.selectedData.extractByKey("instId");
    }
  },
  mounted() {
    this.loadInitData();
    this.loadData(true);
  },

  watch: {
    selectedDataChecked(newVal) {
      if (!newVal) {
        this.selectedData = [];
        this.clearSelection();
        this.$emit("handleDialogSure", this.selectedData);
      }
      // this.curSelectedRowIds = [];
    },
    selectedData(data) {
      this.selectedDataChecked = !!data.length;
      // this.curSelectedRowIds = this.selectedData.extractByKey("instId");
    }
  },
  methods: {
    getRowKeys(row) {
      return row.instId;
    },
    handleSelectionChange(selection, changedRow) {
      // console.log("--->", selection, changedRow);
      this.selectedData = selection;
      // // 检查有没有新增的，有新增的就push
      // if (selection && selection.length) {
      //   selection.forEach(row => {
      //     if (this.curSelectedRowIds.indexOf(row.instId) < 0) {
      //       this.selectedData.push(row);
      //     }
      //   });
      // } else {
      //   // 如果当前一条都没有选中，表示取消全选，则需要把当前页面的rows都遍历一下，splice掉没选中的
      //   // if (!selection.length)
      //   this.data.forEach(row => {
      //     let index = this.selectedData.findIndex(item => {
      //       return row.instId === item.instId;
      //     });
      //     if (index > -1) {
      //       this.selectedData.splice(index, 1);
      //     }
      //   });
      // }
      // // 如果当前的selection没有changedRow，表示changedRow被cancel了，
      // // 如果this.selectedData有这一条，需要splice掉
      // if (changedRow && selection.indexOf(changedRow) < 0) {
      //   if (this.curSelectedRowIds.indexOf(changedRow.instId) > -1) {
      //     for (let index = 0; index < this.selectedData.length; index++) {
      //       if (changedRow.instId === this.selectedData[index].instId) {
      //         this.selectedData.splice(index, 1);
      //         break;
      //       }
      //     }
      //   }
      // }
      // console.log("selectedData", this.selectedData);
      this.$emit("handleDialogSure", this.selectedData);
    },
    rowMultipleChecked() {
      if (
        this.curSelectedRowIds &&
        this.curSelectedRowIds.length &&
        this.data &&
        this.data.length
      ) {
        this.$nextTick(() => {
          // 触发一下是否选中
          this.data.forEach(row => {
            let selected = this.curSelectedRowIds.indexOf(row.instId) > -1;
            this.$refs["multipleTable"].toggleRowSelection(row, selected);
          });
        });
      }
    },
    clearSelection() {
      if (this.$refs["multipleTable"]) {
        this.$refs["multipleTable"].clearSelection();
      }
    },
    loadInitData() {
      this.getOrgBelongMarketClassifyByOrgId();
      if (this.value && this.value.length && typeof this.value === "object") {
        this.selectedData = this.value;
        this.rowMultipleChecked();
      } else {
        this.selectedData = [];
        this.clearSelection();
      }
    },
    getOrgBelongMarketClassifyByOrgId() {
      // this.$http
      //   .get(
      //     "${portal}/assp/ucenterController/v1/getOrgBelongMarketClassifyByOrgId"
      //   )
      //   .then(res => {
      //     this.orgBelongMarketClassifys = res.data.data;
      //   });
      this.$store.dispatch("ucenterDic/actionLoadDic").then(res => {
        let categoryList = res["ROOT_market_classify"];
        this.orgBelongMarketClassifys = categoryList;
      });
    },
    handleClose(done) {
      this.$confirm("确认关闭？")
        .then(_ => {
          done();
        })
        .catch(_ => {});
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.query.pageSize = size;
      this.loadData();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.query.pageNum = currentPage;
      this.loadData();
    },
    loadData(resetPage) {
      this.fullscreenLoading = true;
      if (resetPage) {
        this.query.pageNum = 1;
        this.query.pageSize = 20;
        // this.selectedDataChecked = false;
      }
      req
        .post(
          this.portal + "/assp/activityApplyBase/v1/getApplyByCon",
          this.query
        )
        .then(response => {
          this.data = response.data.data.rows;
          this.query.total = response.data.data.total;
          this.rowMultipleChecked();
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    }
  },
  filters: {}
};
</script>
<style scoped lang="scss">
.query-wrap {
  display: flex;
  justify-content: space-between;
}
.btnRight {
  float: right;
}

table,
table tr th,
table tr td {
  border: 1px solid #d8cece;
  text-align: left;
  padding: 10px;
}

table {
  width: 100%;
  min-height: 25px;
  line-height: 25px;
  text-align: center;
  border-collapse: collapse;
  padding: 2px;
}

th {
  width: 150px;
}

.el-tag {
  margin: 5px;
}

.block {
  float: right;
  margin: 20px;
}

.querySlor {
  margin-top: 15px;
  padding: 10px;
}

.orangeFont {
  color: var(--primary-color);
}

.line {
  margin-right: 100px;
}

.user-djs {
  padding: 50px;
}

.fullname {
  font-size: 18px;
  font-weight: 500;
}

.dsj-container {
  .el-main {
    margin: 0;
    padding: 0 20px;
  }

  .deploy {
    text-align: center;
    padding-top: 1.2em;
  }
}

.dsj-container .el-form-item {
  margin: 0;
  margin-right: 30px;
}

.first-djs {
  margin-top: 20px;
}
.dsj-container ::v-deep .el-avatar > img {
  width: 100%;
}
.mr1 {
  margin-right: 10px;
}
</style>

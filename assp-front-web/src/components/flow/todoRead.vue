<template>
  <el-container class="list_main_content">
    <!--    <el-aside width="200px">-->
    <!--      <b class="top-title el-icon-menu">待阅事项分类</b>-->
    <!--      <FlowTree ref="FlowTree" @currentTree="getCurrent"></FlowTree>-->
    <!--    </el-aside>-->
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main>
        <el-row :gutter="10">
          <el-col :span="8">
            <el-input
              style="width:100%;"
              clearable
              placeholder="请输入标题/流程名称/流程编号"
              prefix-icon="el-icon-search"
              v-model="tableData"
              @keyup.enter.native="searchEnterFun"
              @input="setSearchParamsCatchByKey($event, 'tableData')"
            ></el-input
          ></el-col>
          <el-col :span="4">
            <el-select
              v-model="TYPE_ID_"
              placeholder="请选择分类"
              clearable
              filterable
              @change="setSearchParamsCatchByKey($event, 'TYPE_ID_')"
            >
              <el-option
                v-for="item in taskCategories"
                :key="item.value"
                :label="item.name"
                :value="item.value"
                :disabled="item.disabled"
              >
              </el-option> </el-select
          ></el-col>
          <el-col :span="8">
            <span style="margin-right:8px">到达时间</span>
            <el-date-picker
              v-model="date"
              type="datetimerange"
              align="right"
              style="width:80%"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="['00:00:00', '23:59:59']"
              @change="setSearchParamsCatchByKey($event, 'date')"
            ></el-date-picker>
          </el-col>
          <el-col :span="4" style="text-align: right;">
            <el-button
              type="primary"
              icon="el-icon-search"
              @click="search('find')"
              >查询</el-button
            >
            <el-button size="small" @click="reset" icon="el-icon-refresh"
              >重置</el-button
            ></el-col
          >
        </el-row>
        <!-- default-sort  排序 -->
        <el-table
          :data="rows"
          style="width: 100%"
          border
          stripe
          header-cell-class-name="todo-header-row"
          row-class-name="todo-row"
          size="medium"
          v-loading.fullscreen.lock="fullscreenLoading"
          :default-sort="{ prop: 'createTime', order: 'descending' }"
          @selection-change="handleSelectionChange"
        >
          <el-table-column
            type="selection"
            width="50"
            align="center"
          ></el-table-column>
          <af-table-column
            prop="procInstId"
            align="center"
            label="流程编号"
            width="180"
          ></af-table-column>
          <af-table-column label="标题">
            <template slot-scope="scope">
              <span class="todo-subject" @click="handleRowClick(scope.row)">{{
                scope.row.subject
              }}</span>
            </template>
          </af-table-column>
          <el-table-column
            label="流程名称"
            show-overflow-tooltip
            align="center"
            width="150"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.procDefName }}</span>
            </template>
          </el-table-column>
          <el-table-column label="任务名称" show-overflow-tooltip width="220">
            <template slot-scope="scope">
              <span>{{ scope.row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column
            label="分类"
            prop="typeName"
            show-overflow-tooltip
            align="left"
            width="160"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.typeName || "其他" }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="createTime"
            label="到达时间"
            align="center"
            width="160"
          >
            <template slot-scope="scope">
              <span>{{ scope.row.createTime | dataFormat }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="ownerName"
            label="传阅人"
            align="center"
            width="90"
          ></el-table-column>
          <el-table-column width="90" align="center" label="类型">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.status == 'COPYTO'" size="small"
                >待阅</el-tag
              >
            </template>
          </el-table-column>
        </el-table>
      </el-main>
      <el-footer height="45px">
        <el-row type="flex" justify="end">
          <el-pagination
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[15, 20, 50, 100]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import { Message } from "element-ui";
import TodoMixin from "@/components/flow/mixins/todoMixin";
import { handleBusinessPage } from "@/helper/taskCenterNavigateTo";
export default {
  name: "todoRead",
  components: {
    FlowTree
  },
  mixins: [TodoMixin],
  data() {
    return {
      TYPE_ID_: "",
      tableData: "",
      date: "",
      currentTree: "",
      fullscreenLoading: true,
      ids: "" //传阅任务id集合
    };
  },
  computed: mapState({
    rows: state => state.storeProcess.rows,
    pagination: state => state.storeProcess.pagination,
    total: state => state.storeProcess.total
  }),
  methods: {
    //批量勾选待阅流程执行已阅操作
    handleSelectionChange(val) {
      this.ids = "";
      if (val.length > 0) {
        for (let i = 0; i < val.length; i++) {
          this.ids = this.ids + val[i].id + ",";
        }
        this.ids = this.ids.substring(0, this.ids.length - 1);
      }
    },
    noticeTurnDode() {
      if (this.ids != "") {
        this.$store
          .dispatch("storeProcess/noticeTurnDode", this.ids)
          .then(() => {
            this.search("find");
          });
      } else {
        Message.warning("请选择要阅读的任务");
      }
    },
    //Loading 加载中
    openFullScreen() {
      this.fullscreenLoading = true;
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.$store.dispatch("storeProcess/setPaginationSize", size);
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.$store.dispatch("storeProcess/setPaginationPageNum", currentPage);
      this.search();
    },
    //回车查询
    searchEnterFun: function(e) {
      var keyCode = window.event ? e.keyCode : e.which;
      if (keyCode == 13) {
        this.search("find");
      }
    },
    // 查询
    search(str) {
      // const currentUser = this.$store.state.user.currentUserDetail.user;
      this.openFullScreen();
      if (str == "find") {
        this.$store.dispatch("storeProcess/setPaginationPageNum", 1);
      }
      let querys = [
        {
          group: "main",
          operation: "EQUAL",
          property: "IS_READ_",
          relation: "AND",
          value: "0"
        }
      ]; //查询条件
      let queryFilter = {};
      let pageBean = { pageBean: this.pagination };
      if (this.tableData) {
        querys = [
          {
            property: "bpm_pro_inst.subject_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          },
          {
            property: "bpm_task_notice.proc_inst_id_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          },
          {
            property: "bpm_pro_inst.proc_def_name_",
            value: this.tableData,
            group: "main1",
            operation: "LIKE",
            relation: "OR"
          }
        ];
      }
      if (this.date) {
        let beginDate = ""; //开始时间
        let endDate = ""; //结束时间
        beginDate = utils.formatDate(this.date[0].getTime());
        endDate = utils.formatDate(this.date[1].getTime());
        querys.push({
          property: "bpm_task_notice.create_time_",
          value: [beginDate, endDate],
          group: "time",
          operation: "BETWEEN",
          relation: "AND"
        });
      }
      if (this.TYPE_ID_) {
        querys.push({
          property: "TYPE_ID_",
          value: this.TYPE_ID_,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.currentTree) {
        querys.push({
          property: "bpm_pro_inst.type_id_",
          value: this.currentTree,
          group: "typeId",
          operation: "IN",
          relation: "AND"
        });
      }
      queryFilter = { pageBean: this.pagination, querys };
      this.$store
        .dispatch("storeProcess/getNoticeTodoReadList", queryFilter)
        .then(() => {
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.tableData = "";
      this.date = "";
      this.TYPE_ID_ = "";
      this.search("find");
    },
    handleRowClick(row) {
      if (row.dataType === "1") {
        if (row.businessPage) {
          let businessPage = handleBusinessPage(row.businessPage, "read");
          if (!businessPage) return;
          this.$router.push({
            path: businessPage,
            query: {
              toReadId: row.id
            }
          });
        } else {
          this.$router.push({
            name: "flowRead",
            query: {
              toReadId: row.id
            }
          });
        }
      } else {
        this.$router.push("/inst/" + row.procInstId + "/read/" + row.id);
      }
    },
    //子组件传值父组件(待办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getNoticeTodoReadList", pageBean)
          .then(() => {
            this.fullscreenLoading = false;
          });
      } else {
        let ids = [];
        this.getFlowTrees(data, ids);
        this.currentTree = ids.join(",");
        this.search("find");
      }
    },
    getFlowTrees(data, ids) {
      ids.push(data.id);
      let arr = data.children;
      for (var i = 0; i < arr.length; i++) {
        this.getFlowTrees(arr[i], ids);
      }
    }
  },
  created() {
    // 回填跳转详情时候缓存当前页面搜索条件
    if (this.$root.$data[`${this.$route.name}_searchParams`]) {
      const { tableData, TYPE_ID_, date } = this.$root.$data[
        `${this.$route.name}_searchParams`
      ];
      this.tableData = tableData;
      this.TYPE_ID_ = TYPE_ID_;
      this.date = date;
      this.search("find");
    } else {
      this.search();
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.todo-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.todo-row {
  font-size: 13px;
  color: #000;
}

.el-container {
  background-color: #fff;
}

.el-row {
  margin-bottom: 20px;
}

.el-header {
  border-bottom: 1.5px solid #ededed;
}

.todo-subject {
  cursor: pointer;
  color: var(--primary-color);
  font-weight: 500;
}

.top-title {
  line-height: 58px;
  margin-left: 20px;
  font-size: 16px;
  color: #a2a2a2;
}

>>>.el-tree {
  position: relative;
  cursor: default;
  background: #FFF;
  color: #303133;
  font-size: 13px;
}
</style>

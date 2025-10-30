<template>
  <el-container>
    <el-main>
      <el-row :gutter="10">
        <el-col :span="8">
          <el-input
            style="width:100%"
            clearable
            placeholder="标题/任务名称/流程编号"
            prefix-icon="el-icon-search"
            v-model="tableData"
            @keyup.enter.native="searchEnterFun"
            @change="setSearchParamsCatchByKey($event, 'tableData')"
          ></el-input
        ></el-col>
        <el-col :span="4">
          <el-select
            v-model="TYPE_ID_"
            placeholder="请选择"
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
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="8">
          <span style="margin-right:8px">到达时间</span>
          <el-date-picker
            v-model="date"
            type="datetimerange"
            align="right"
            style="width:85%"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="['00:00:00', '23:59:59']"
            @change="setSearchParamsCatchByKey($event, 'date')"
          >
          </el-date-picker>
        </el-col>
        <el-col :span="4">
          <el-button
            style="margin-left: 20px"
            type="primary"
            icon="el-icon-search"
            @click="search('find')"
            >查询</el-button
          >
          <el-button @click="reset" icon="el-icon-refresh"
            >重置</el-button
          ></el-col
        >
      </el-row>
      <!-- default-sort  排序 -->
      <el-table
        :data="rows"
        border
        stripe
        style="width: 100%"
        header-cell-class-name="todo-header-row"
        row-class-name="todo-row"
        v-loading.fullscreen.lock="fullscreenLoading"
        :default-sort="{ prop: 'createTime', order: 'descending' }"
      >
        <!-- <el-table-column type="index" width="50" align="center" label="序号"></el-table-column> -->
        <af-table-column prop="procInstId" label="流程编号"></af-table-column>
        <af-table-column label="标题" show-overflow-tooltip>
          <template slot-scope="scope">
            <span class="todo-subject" @click="handleRowClick(scope.row)">{{
              scope.row.taskSubject
            }}</span>
          </template>
        </af-table-column>
        <el-table-column label="任务名称" show-overflow-tooltip>
          <template slot-scope="scope">
            <span>{{ scope.row.taskName }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="分类"
          prop="typeName"
          show-overflow-tooltip
          width="160"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.typeName || "其他" }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="到达时间" width="180">
          <template slot-scope="scope">
            <span>{{ scope.row.createTime | dataFormat }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="finishTime" label="任务完成时间" width="180">
          <template slot-scope="scope">
            <span>{{ scope.row.finishTime | dataFormat }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="assigneeName"
          label="被转办人"
          width="100"
        ></el-table-column>
        <el-table-column width="80" align="center" label="类型">
          <template slot-scope="scope">
            <el-tag
              v-if="scope.row.turnType == 'turn'"
              type="success"
              size="small"
              >转办</el-tag
            >
          </template>
        </el-table-column>
        <!--<el-table-column width="78" align="center" label="操作">
          <template slot-scope="scope">
            <el-button
              v-if="!scope.row.finishTime"
              type="danger"
              @click="delBpmTaskMyDelegateById(scope.row)"
              size="small"
              >收回</el-button
            >
          </template>
        </el-table-column>-->
      </el-table>
    </el-main>
    <el-footer height="45px">
      <el-row type="flex" justify="end">
        <el-pagination
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :current-page="pagination.page"
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </el-row>
    </el-footer>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import TodoMixin from "@/components/flow/mixins/todoMixin";
import { handleBusinessPage } from "@/helper/taskCenterNavigateTo";

export default {
  name: "myDelegate",
  components: {
    FlowTree
  },
  mixins: [TodoMixin],
  data() {
    return {
      tableData: "",
      date: "",
      currentTree: "",
      fullscreenLoading: true
    };
  },
  computed: mapState({
    rows: state => state.storeProcess.rows,
    pagination: state => state.storeProcess.pagination,
    total: state => state.storeProcess.total
  }),
  methods: {
    //根据任务ID收回转办任务
    delBpmTaskMyDelegateById(row) {
      this.$confirm("确认收回此任务?", "提示", {
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
        closeOnClickModal: false
      }).then(() => {
        this.$store
          .dispatch("storeProcess/retrieveBpmTask", row.taskId)
          .then(() => {
            this.search();
          });
      });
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
      this.openFullScreen();
      if (str == "find") {
        this.$store.dispatch("storeProcess/setPaginationPageNum", 1);
      }
      let querys = []; //查询条件
      let queryFilter = {};
      let pageBean = { pageBean: this.pagination };
      let beginDate = ""; //开始时间
      let endDate = ""; //结束时间
      let group = "main1"; //判断条件
      if (this.tableData == "" && (this.date == "" || this.date == null)) {
        if (this.currentTree != "") {
          querys = [
            {
              property: "a.type_id_",
              value: this.currentTree,
              group: "typeId",
              operation: "IN",
              relation: "AND"
            }
          ];
        }
      } else {
        if (this.tableData != "" && this.date != "" && this.date != null) {
          group = "time";
        }
        if (this.date != null && this.date != "") {
          beginDate = utils.formatDate(this.date[0].getTime());
          endDate = utils.formatDate(this.date[1].getTime());
        }
        if (this.currentTree != "") {
          querys = [
            {
              property: "a.type_id_",
              value: this.currentTree,
              group: "typeId",
              operation: "IN",
              relation: "AND"
            },
            {
              property: "a.task_subject_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.proc_inst_id_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.task_name_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.create_time_",
              value: [beginDate, endDate],
              group: group,
              operation: "BETWEEN",
              relation: "AND"
            }
          ];
        } else {
          querys = [
            {
              property: "a.task_subject_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.proc_inst_id_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.task_name_",
              value: this.tableData,
              group: "main1",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "a.create_time_",
              value: [beginDate, endDate],
              group: group,
              operation: "BETWEEN",
              relation: "AND"
            }
          ];
        }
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
      queryFilter = { pageBean: this.pagination, querys };
      this.$store.dispatch("storeProcess/getDelegate", queryFilter).then(() => {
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
      if (row.dataType === "6") {
        // 4 通知公告 6 拎包宝贝 5 工单
        this.$router.push({
          path: `/iframe/${encodeURIComponent(
            row.urlPc + (row.dataType === "6" ? "&isHideLayouts=1" : "")
          )}`,
          query: {
            name: row.typeName + "-任务详情",
            back: ["5", "6"].includes(row.dataType) ? 1 : 0
          }
        });
      } else if (row.dataType === "1") {
        if (row.businessPage) {
          let businessPage = handleBusinessPage(row.businessPage, "view");
          if (!businessPage) return;
          this.$router.push({
            path: businessPage,
            query: {
              instId: row.procInstId
            }
          });
        } else {
          this.$router.push({
            name: "groupMyDelegate",
            query: {
              instId: row.procInstId
            }
          });
        }
      } else {
        this.$router.push("/inst/" + row.procInstId);
      }
    },
    //子组件传值父组件(待办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store.dispatch("storeProcess/getDelegate", pageBean).then(() => {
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
    let pageBean = {
      pageBean: { page: "1", pageSize: "10", showTotal: "true" }
    }; //初次加载默认pageBean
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
      this.$store.dispatch("storeProcess/getDelegate", pageBean).then(() => {
        //页面加载调用tudo.js里面的分页方法
        this.fullscreenLoading = false;
      });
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
  line-height:58px;
  margin-left:20px;
  font-size :16px;
  color: #a2a2a2;
}
>>>.el-tree {
    position: relative;
    cursor: default;
    background: #FFF;
    color: #303133;
    font-size :13px;
}
</style>

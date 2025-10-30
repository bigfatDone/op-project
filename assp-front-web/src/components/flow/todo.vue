<template>
  <el-container>
    <el-main>
      <el-row :gutter="10">
        <el-col :span="4">
          <el-input
            style="width:100%;"
            clearable
            placeholder="请输入编号精确查询"
            prefix-icon="el-icon-search"
            v-model="searchProcInstId"
            @keyup.enter.native="searchEnterFun"
            @input="setSearchParamsCatchByKey($event, 'searchProcInstId')"
          ></el-input
        ></el-col>
        <el-col :span="4">
          <el-input
            style="width:100%;"
            clearable
            placeholder="请输入标题关键字查询"
            prefix-icon="el-icon-search"
            v-model="searchSubject"
            @keyup.enter.native="searchEnterFun"
            @input="setSearchParamsCatchByKey($event, 'searchSubject')"
          ></el-input>
        </el-col>
        <el-col :span="4">
          <!-- <span style="margin-left: 10px;margin-right:8px">分类</span> -->
          <el-select
            v-model="TYPE_ID_"
            placeholder="请选择分类"
            style="width:100%;"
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
          <span style="margin-left: 10px;margin-right:8px">到达时间</span>
          <el-date-picker
            v-model="date"
            type="datetimerange"
            align="right"
            style="width: 80%;"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="['00:00:00', '23:59:59']"
            @change="setSearchParamsCatchByKey($event, 'date')"
          ></el-date-picker>
        </el-col>
        <el-col :span="4" style="text-align: right;">
          <el-button
            size="small"
            type="primary"
            icon="el-icon-search"
            @click="search('find')"
            >查询</el-button
          >
          <el-button size="small" @click="reset" icon="el-icon-refresh"
            >重置</el-button
          >
        </el-col>
      </el-row>
      <!-- default-sort  排序 -->
      <el-table
        :data="rows"
        border
        stripe
        style="width: 100%; "
        header-cell-class-name="todo-header-row"
        row-class-name="todo-row"
        v-loading.fullscreen.lock="fullscreenLoading"
        :default-sort="{ prop: 'createTime', order: 'descending' }"
        @selection-change="handleSelectionChange"
      >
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
        <af-table-column
          label="流程名称"
          show-overflow-tooltip
          align="left"
          width="180"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.procDefName }}</span>
          </template>
        </af-table-column>
        <af-table-column
          label="任务名称"
          show-overflow-tooltip
          align="left"
          width="220"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.name }}</span>
          </template>
        </af-table-column>
        <af-table-column
          label="分类"
          prop="typeName"
          show-overflow-tooltip
          align="left"
          width="160"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.typeName || "其他" }}</span>
          </template>
        </af-table-column>
        <el-table-column
          prop="createTime"
          label="到达时间"
          align="center"
          width="160"
        ></el-table-column>
        <el-table-column
          prop="creator"
          label="发起人"
          align="center"
          width="90"
        ></el-table-column>
        <el-table-column width="100" align="center" label="类型">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status == 'NORMAL'" size="small"
              >待办</el-tag
            >
            <el-tag v-if="scope.row.status == 'TRANSFORMED'" size="small"
              >流转</el-tag
            >
            <el-tag v-if="scope.row.status == 'TRANSFORMEDINQU'" size="small"
              >征询</el-tag
            >
            <el-tag v-if="scope.row.status == 'DELIVERTO'" size="small"
              >转办</el-tag
            >
            <el-tag v-if="scope.row.status == 'FOLLOW'" size="small"
              >跟踪</el-tag
            >
            <el-tag
              v-if="
                scope.row.status == 'COMMU' ||
                  scope.row.status == 'communication'
              "
              size="small"
              >沟通</el-tag
            >
            <el-tag v-if="scope.row.status == 'communicating'" size="small"
              >沟通中</el-tag
            >
            <el-tag v-if="scope.row.status == 'BACK'" size="small">驳回</el-tag>
            <el-tag v-if="scope.row.status == 'ADDSIGN'" size="small"
              >加签</el-tag
            >
            <el-tag v-if="scope.row.status == 'AGENT'" size="small"
              >委托</el-tag
            >
            <el-tag v-if="scope.row.status == 'SHARE'" size="small"
              >共享</el-tag
            >
            <el-tag v-if="scope.row.status == 'BACKSHARE'" size="small"
              >驳回共享</el-tag
            >
            <el-tag v-if="scope.row.status == 'APPROVELINEED'" size="small"
              >并行审批</el-tag
            >
            <el-tag v-if="scope.row.status == 'SIGNSEQUENCEED'" size="small"
              >顺序签署</el-tag
            >
            <el-tag v-if="scope.row.status == 'SIGNLINEED'" size="small"
              >并行签署</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="100" fixed="right">
          <template v-slot="{ row }">
            <el-button
              type="primary"
              size="mini"
              v-if="
                (row.status == 'BACK' ||
                  row.instStatus == 'back' ||
                  row.instStatus == 'backToStart') &&
                  row.name.includes('经销商发起')
              "
              @click="deleteInstr(row.procInstId)"
              >删除
            </el-button>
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
          :page-sizes="[15, 50, 100]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </el-row>
    </el-footer>
    <!-- 流程传阅-->
    <TaskToCopyTo ref="taskToCopyTo" :taskId="ids" />
  </el-container>
</template>

<script>
import { mapState } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import { Message } from "element-ui";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import { getAsspApiParams } from "@/helper";
import TodoMixin from "@/components/flow/mixins/todoMixin";
import { taskCenterNavigateTo } from "@/helper/taskCenterNavigateTo";

export default {
  name: "todo",
  components: {
    FlowTree,
    TaskToCopyTo
  },
  mixins: [TodoMixin],
  data() {
    return {
      searchSubject: "",
      TYPE_ID_: "",
      searchProcInstId: "",
      date: "",
      currentTree: "",
      fullscreenLoading: true,
      urgentStateConf: {},
      urgentStateConfList: [],
      urgentStateVal: "",
      ids: "", //待办任务id集合
      defaultFiledShowConf: {},
      flowQuerys: []
    };
  },
  computed: mapState({
    rows: state => state.storeProcess.rows,
    pagination: state => state.storeProcess.pagination,
    total: state => state.storeProcess.total
  }),
  methods: {
    async deleteInstr(instId) {
      const confirm = await this.$confirm("是否确定删除点将单?", "提示", {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning"
      });
      if (confirm === "confirm") {
        const { data } = this.$http
          .remove("${bpmRunTime}/runtime/instance/v1/remove?ids=" + instId)
          .catch(e => e);
        if (data.state) {
          this.search();
          this.$message({
            type: "success",
            message: "删除成功!"
          });
        } else {
          this.$message({
            type: "info",
            message: "删除失败"
          });
        }
      }
    },
    //流程传阅
    taskToCopyTo() {
      if (this.ids == "") {
        Message.warning("请选择要传阅的流程");
        return;
      }
      this.$refs.taskToCopyTo.handleClose(); //父组件调用子组件方法
    },
    //批量勾选待办流程获取
    handleSelectionChange(val) {
      this.ids = "";
      if (val.length > 0) {
        for (let i = 0; i < val.length; i++) {
          this.ids = this.ids + val[i].id + ",";
        }
        this.ids = this.ids.substring(0, this.ids.length - 1);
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
      if (str === "find") {
        this.$store.dispatch("storeProcess/setPaginationPageNum", 1);
      }
      let querys = []; //查询条件
      let queryFilter = {};
      let pageBean = { pageBean: this.pagination };
      let beginDate = ""; //开始时间
      let endDate = ""; //结束时间
      let group = "main"; //判断条件
      if (this.searchSubject) {
        querys = [
          {
            property: "subject_",
            value: this.searchSubject,
            group: "main",
            operation: "LIKE",
            relation: "AND"
          }
        ];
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
      if (this.searchProcInstId) {
        querys.push({
          property: "proc_inst_id_",
          value: this.searchProcInstId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.urgentStateVal) {
        querys.push({
          property: "urgentStateValue",
          value: this.urgentStateVal,
          group: "main",
          operation: "IN",
          relation: "OR"
        });
      }
      if (this.currentTree) {
        querys.push({
          property: "type_id_",
          value: this.currentTree,
          group: "typeId",
          operation: "IN",
          relation: "AND"
        });
      }
      if (this.date) {
        beginDate = utils.formatDate(this.date[0].getTime());
        endDate = utils.formatDate(this.date[1].getTime());
        querys.push({
          property: "tmp.create_time_",
          value: [beginDate, endDate],
          group: "time",
          operation: "BETWEEN",
          relation: "AND"
        });
      }
      querys = querys.concat(this.flowQuerys);
      queryFilter = { pageBean: this.pagination, querys };
      this.openFullScreen();
      this.$store
        .dispatch("storeProcess/getTodoByPagination", queryFilter)
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.searchSubject = "";
      this.searchProcInstId = "";
      this.date = "";
      this.TYPE_ID_ = "";
      this.search("find");
    },
    handleRowClick(row) {
      taskCenterNavigateTo.call(this, row);
    },
    //子组件传值父组件(待办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getTodoByPagination", pageBean)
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
    },
    formatConfListToObj() {
      let editConfObj = {};
      let tempList = JSON.parse(JSON.stringify(this.filedShowConfList));
      tempList.forEach(c => {
        let key = c.name;
        editConfObj[key] = c;
      });
      this.$set(this, "defaultFiledShowConf", editConfObj);
    }
  },
  created() {
    let this_ = this;
    this.$http
      .get("${portal}/sys/sysProperties/v1/getByAlias?alias=taskListFiledConf")
      .then(function(resp) {
        if (resp.data) {
          this_.filedShowConfList = resp.data;
          this_.formatConfListToObj();
        }
      });
    let relevantFlow = null;
    if (sessionStorage.getItem("relevantFlow" !== null)) {
      let relevantFlowitem = JSON.parse(sessionStorage.getItem("relevantFlow"))[
        "v-todo"
      ];
      relevantFlow = JSON.parse(relevantFlowitem);
    }
    let typeIds = [];
    let flowIds = [];
    if (relevantFlow !== null) {
      relevantFlow.flowType.forEach(item => {
        typeIds.push(item.defKey);
      });
      relevantFlow.flow.forEach(item => {
        flowIds.push(item.defKey);
      });
    }
    // 流程类型id先写死
    let flowtypeLists = typeIds.length > 0 ? typeIds : [];
    let flowLists = flowIds.length > 0 ? flowIds : [];
    this.flowQuerys = [];
    if (flowtypeLists.length > 0) {
      this.flowQuerys.push(
        getAsspApiParams("TYPE_ID_", flowtypeLists, "groupUrgent", "IN", "OR")
      );
    }
    if (flowLists.length > 0) {
      this.flowQuerys.push(
        getAsspApiParams("PROC_DEF_KEY_", flowLists, "groupUrgent", "IN", "AND")
      );
    }
    let pageBean = {
      pageBean: { page: "1", pageSize: "15", showTotal: "true" },
      querys: this.flowQuerys
    }; //初次加载默认pageBean

    this.$store
      .dispatch("storeProcess/getUrgentStateConf", { getConf: true })
      .then(data => {
        // 回填跳转详情时候缓存当前页面搜索条件
        if (this.$root.$data[`${this.$route.name}_searchParams`]) {
          const {
            searchProcInstId,
            searchSubject,
            TYPE_ID_,
            date
          } = this.$root.$data[`${this.$route.name}_searchParams`];
          this.searchProcInstId = searchProcInstId;
          this.searchSubject = searchSubject;
          this.TYPE_ID_ = TYPE_ID_;
          this.date = date;
          this.search("find");
        } else {
          this.$store
            .dispatch("storeProcess/getTodoByPagination", pageBean)
            .then(() => {
              //页面加载调用tudo.js里面的分页方法
              this.fullscreenLoading = false;
            });
        }

        if (data.conf) {
          try {
            data.conf = JSON.parse(data.conf);
          } catch (error) {
            data.conf = eval("(" + data.conf + ")");
          }
          this.urgentStateConfList = data.conf;
          let conf = {};
          for (let index = 0, c; (c = data.conf[index++]); ) {
            if (c.default) {
              this.urgentStateConf.defaultValue = c.state;
            }
            conf[c.state] = c;
          }
          this.urgentStateConf.conf = conf;
        }
      });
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

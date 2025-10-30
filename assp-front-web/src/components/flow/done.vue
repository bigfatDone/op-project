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
            v-model="searchWfInstId"
            @keyup.enter.native="searchEnterFun"
            @input="setSearchParamsCatchByKey($event, 'searchWfInstId')"
          ></el-input
        ></el-col>
        <el-col :span="4">
          <el-input
            style="width:100%;margin-left: 10px"
            clearable
            placeholder="请输入标题关键字查询"
            prefix-icon="el-icon-search"
            v-model="searchSubject"
            @keyup.enter.native="searchEnterFun"
            @input="setSearchParamsCatchByKey($event, 'searchSubject')"
          ></el-input
        ></el-col>
        <el-col :span="3">
          <el-select
            v-model="TYPE_ID_"
            style="width: 100%;margin-left: 10px;"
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
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="3">
          <el-select
            v-model="STATUS_"
            style="width: 100%;margin-left: 10px;"
            placeholder="是否办结"
            clearable
            filterable
            @change="setSearchParamsCatchByKey($event, 'STATUS_')"
          >
            <el-option
              v-for="item in [
                { name: '全部', value: '' },
                { name: '已办结', value: 'end' },
                { name: '未办结', value: 'running' }
              ]"
              :key="item.value"
              :label="item.name"
              :value="item.value"
              :disabled="item.disabled"
            >
            </el-option>
          </el-select>
        </el-col>
        <el-col :span="6">
          <span style="margin-left: 10px;margin-right:8px">发起时间</span>
          <el-date-picker
            v-model="date"
            type="datetimerange"
            style="width: 80%;"
            align="right"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="['00:00:00', '23:59:59']"
            @change="setSearchParamsCatchByKey($event, 'date')"
          >
          </el-date-picker
        ></el-col>
        <el-col :span="4" style="text-align: right;">
          <el-button
            style="margin-left: 20px"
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
        style="width: 100%"
        stripe
        border
        header-cell-class-name="done-header-row"
        row-class-name="done-row"
        size="medium"
        v-loading.fullscreen.lock="fullscreenLoading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="index"
          label="序号"
          width="50"
          align="center"
        ></el-table-column>
        <af-table-column
          prop="id"
          align="center"
          label="流程编号"
          width="180"
        ></af-table-column>
        <af-table-column label="标题">
          <template slot-scope="scope">
            <span class="done-subject" @click="handleRowClick(scope.row)">{{
              scope.row.subject
            }}</span>
          </template>
        </af-table-column>
        <el-table-column
          label="流程名称"
          show-overflow-tooltip
          align="left"
          width="200"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.procDefName }}</span>
          </template>
        </el-table-column>
        <af-table-column
          label="分类"
          prop="typeName"
          show-overflow-tooltip
          align="left"
          width="140"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.typeName || "其他" }}</span>
          </template>
        </af-table-column>
        <el-table-column
          label="是否办结"
          show-overflow-tooltip
          align="center"
          width="80"
        >
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status == 'end'" type="danger" size="small"
              >已办结</el-tag
            >
            <el-tag v-if="scope.row.status != 'end'" size="small"
              >未办结</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column
          label="操作时间"
          show-overflow-tooltip
          align="center"
          width="150"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.completeTime | dataFormat }}</span>
          </template>
        </el-table-column>
        <el-table-column
          label="发起时间"
          show-overflow-tooltip
          align="center"
          width="150"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.createTime | dataFormat }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="creator"
          label="发起人"
          width="100"
          align="center"
        ></el-table-column>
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
    <el-dialog
      title="撤回"
      :visible.sync="dialogFormVisible"
      :close-on-click-modal="false"
    >
      <el-input
        type="textarea"
        :autosize="{ minRows: 4, maxRows: 4 }"
        placeholder="请输入撤回意见"
        v-model="opinion"
      ></el-input>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="saveRevoke" size="small"
          >确 定</el-button
        >
        <el-button @click="exitRevoke" size="small">取 消</el-button>
      </div>
    </el-dialog>
    <!-- 流程传阅-->
    <TaskToCopyTo ref="taskToCopyTo" :instId="ids" />
  </el-container>
</template>

<script>
import { mapState } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import { getAsspApiParams } from "@/helper";
import { query2Obj } from "@/helper/url.js";
import TodoMixin from "@/components/flow/mixins/todoMixin";
import {
  taskNavigateToType4567,
  handleBusinessPage
} from "@/helper/taskCenterNavigateTo";

export default {
  name: "doneRead",
  components: {
    FlowTree,
    TaskToCopyTo
  },
  mixins: [TodoMixin],
  data() {
    return {
      STATUS_: "",
      searchSubject: "",
      searchWfInstId: "",
      date: "",
      currentTree: "",
      fullscreenLoading: true,
      dialogFormVisible: false,
      opinion: "",
      id: "",
      ids: "", //已办实例id集合
      flowQuerys: []
    };
  },
  computed: mapState({
    rows: state => state.storeProcess.rows,
    pagination: state => state.storeProcess.pagination,
    total: state => state.storeProcess.total
  }),
  methods: {
    //流程传阅
    taskToCopyTo() {
      if (this.ids == "") {
        this.$message.warning("请选择要传阅的流程");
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
    formatDate(value) {
      return utils.formatDate(value.createTime);
    },
    handleClose(done) {
      this.dialogFormVisible = true;
    },
    //撤回到上一个节点
    handleRevoke(id) {
      this.dialogFormVisible = true;
      this.id = id;
    },
    saveRevoke() {
      /*if(this.opinion==""){
        this.$message.warning("请填写撤回意见");
    		return false;
      }*/
      let data = {
        instanceId: this.id,
        isHandRevoke: true,
        cause: this.opinion
      };
      this.$store.dispatch("storeProcess/revokeInstance", data).then(() => {
        this.dialogFormVisible = false;
        this.opinion = "";
        this.search();
      });
    },
    exitRevoke() {
      this.dialogFormVisible = false;
      this.opinion = "";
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
      let group = "main"; //判断条件
      if (
        this.searchSubject == "" &&
        this.searchWfInstId == "" &&
        (this.date == "" || this.date == null)
      ) {
        if (this.currentTree != "") {
          querys = [
            {
              property: "type_id_",
              value: this.currentTree,
              group: "typeId",
              operation: "IN",
              relation: "AND"
            }
          ];
        }
      } else {
        if (this.searchSubject != "" && this.date != "" && this.date != null) {
          group = "time";
        }
        if (this.date != null && this.date != "") {
          beginDate = utils.formatDate(this.date[0].getTime());
          endDate = utils.formatDate(this.date[1].getTime());
        }
        if (this.currentTree) {
          querys = [
            {
              property: "type_id_",
              value: this.currentTree,
              group: "typeId",
              operation: "IN",
              relation: "AND"
            }
          ];
        }
        if (this.searchSubject) {
          querys.push({
            property: "subject_",
            value: this.searchSubject,
            group: "main",
            operation: "LIKE",
            relation: "AND"
          });
        }
        if (this.searchWfInstId) {
          querys.push({
            property: "wfInst.id_",
            value: this.searchWfInstId,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          });
        }
        if (beginDate && endDate) {
          querys.push({
            property: "wfInst.create_time_",
            value: [beginDate, endDate],
            group: group,
            operation: "BETWEEN",
            relation: "AND"
          });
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
      if (this.STATUS_) {
        querys.push({
          property: "STATUS_",
          value: this.STATUS_ === "running" ? "end" : this.STATUS_,
          group: "main",
          operation: this.STATUS_ === "running" ? "NOT_EQUAL" : "EQUAL",
          relation: "AND"
        });
      }
      querys = querys.concat(this.flowQuerys);
      queryFilter = { pageBean: this.pagination, querys };
      this.$store
        .dispatch("storeProcess/getDoneByPagination", queryFilter)
        .then(() => {
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.searchSubject = "";
      this.searchWfInstId = "";
      this.date = "";
      this.TYPE_ID_ = "";
      this.status = "";
      this.search("find");
    },
    handleRowClick(row) {
      //判断是否显示撤回按钮
      /* if (
        !(row.status != "running" || row.opinionStatus != "agree") ||
        row.opinionStatus == "inqu"
      ) {
        this.$router.push("/inst/" + row.id + "/done");
      } else {
        this.$router.push("/inst/" + row.id + "/doneList");
      }*/
      if (row.dataType == "1") {
        if (row.businessPage) {
          const businessPage = handleBusinessPage(row.businessPage, "view");
          if (!businessPage) return;
          this.$router.push({
            path: businessPage,
            query: {
              instId: row.id,
              taskId: row.name,
              procDefKey: row.procDefKey
            }
          });
        } else {
          this.$router.push({
            name: "flowInst",
            query: {
              instId: row.id,
              taskId: row.name,
              procDefKey: row.procDefKey
            }
          });
        }
      } else if (row.dataType == "2") {
        this.$router.push({
          path: "marketSubsidyDetail/view/one/one",
          query: {
            id: row.businessId
          }
        });
      } else if (row.dataType == "3") {
        this.$router.push("/BSTaskDetailView/" + row.id + "/" + row.boId);
      } else if (["4", "5", "6", "7"].includes(row.dataType)) {
        // 4 通知公告 5 拎包宝贝 6 工单
        taskNavigateToType4567.call(this, row);
      } else if (["8", "9"].includes(row.dataType)) {
        window.open(row.urlPc, "_blank");
      } else if (["10"].includes(row.dataType)) {
        const query = query2Obj(row.urlPc);
        this.$router.push({
          path: "groupInvestment/createMarket",
          query: {
            id: query.id,
            potentialCustomerId: query.potentialCustomerId,
            title: row.subject
          }
        });
      } else {
        this.$router.push("/inst/" + row.id + "/request");
      }
    },
    //子组件传值父组件(已办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getDoneByPagination", pageBean)
          .then(() => {
            //页面加载调用done.js里面的分页方法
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
    let relevantFlow = null;
    if (sessionStorage.getItem("relevantFlow" !== null)) {
      let relevantFlowitem = JSON.parse(sessionStorage.getItem("relevantFlow"))[
        "v-done"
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

    // 回填跳转详情时候缓存当前页面搜索条件
    if (this.$root.$data[`${this.$route.name}_searchParams`]) {
      const {
        searchWfInstId,
        searchSubject,
        TYPE_ID_,
        STATUS_,
        date
      } = this.$root.$data[`${this.$route.name}_searchParams`];
      this.searchWfInstId = searchWfInstId;
      this.searchSubject = searchSubject;
      this.TYPE_ID_ = TYPE_ID_;
      this.STATUS_ = STATUS_;
      this.date = date;
      this.search("find");
    } else {
      this.$store
        .dispatch("storeProcess/getDoneByPagination", pageBean)
        .then(() => {
          //页面加载调用done.js里面的分页方法
          this.fullscreenLoading = false;
        });
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.done-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.done-row {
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

.done-subject {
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

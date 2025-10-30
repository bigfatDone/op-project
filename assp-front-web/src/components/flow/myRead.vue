<template>
  <el-container>
    <el-main>
      <el-row :gutter="10">
        <el-col :span="8">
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
        <el-col :span="8">
          <el-input
            style="width:100%;"
            clearable
            placeholder="请输入标题关键字查询"
            prefix-icon="el-icon-search"
            v-model="searchSubject"
            @keyup.enter.native="searchEnterFun"
            @input="setSearchParamsCatchByKey($event, 'searchSubject')"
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
            </el-option>
          </el-select>
        </el-col>
      </el-row>
      <el-row :gutter="10">
        <el-col :span="8">
          <span style="margin-right:8px">到达时间</span>
          <el-date-picker
            v-model="date"
            type="datetimerange"
            style="width:85%;"
            align="right"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="['00:00:00', '23:59:59']"
            @change="setSearchParamsCatchByKey($event, 'date')"
          ></el-date-picker
        ></el-col>
        <el-col :span="4" style="text-align: left;">
          <el-button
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
              scope.row.subject
            }}</span>
          </template>
        </af-table-column>
        <el-table-column label="流程名称" show-overflow-tooltip width="200">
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
        <el-table-column
          prop="assigneeName"
          label="被传阅人"
          width="90"
        ></el-table-column>
        <el-table-column width="80" align="center" label="阅读状态">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.isRead == 0" type="danger" size="small"
              >待阅</el-tag
            >
            <el-tag v-if="scope.row.isRead == 1" type="success" size="small"
              >已阅</el-tag
            >
          </template>
        </el-table-column>
        <!-- <el-table-column width="80" align="center" label="撤回状态">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.isRevoke == 0" size="small"
              >未撤回</el-tag
            >
            <el-tag v-if="scope.row.isRevoke == 1" type="danger" size="small"
              >已撤回</el-tag
            >
          </template>
        </el-table-column> -->
        <!--<el-table-column width="80" align="center" label="操作">
          <template slot-scope="scope">
            <el-button
              v-if="scope.row.isRevoke == 0"
              type="danger"
              @click="delBpmTaskNoticeById(scope.row)"
              size="small"
              >撤回</el-button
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
          :page-sizes="[15, 20, 50, 100]"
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
  name: "myRead",
  components: {
    FlowTree
  },
  mixins: [TodoMixin],
  data() {
    return {
      tableData: "",
      searchSubject: "",
      searchWfInstId: "",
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
    //根据ID主键ID删除传阅任务
    delBpmTaskNoticeById(row) {
      this.$confirm("确认撤回此任务?", "提示", {
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
        closeOnClickModal: false
      }).then(() => {
        this.$store
          .dispatch("storeProcess/delBpmTaskNoticeById", row.id)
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
      let group = "main1"; //判断条件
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
      if (this.searchSubject) {
        querys.push({
          property: "bpm_pro_inst.subject_",
          value: this.searchSubject,
          group: "main",
          operation: "LIKE",
          relation: "AND"
        });
      }
      if (this.searchWfInstId) {
        querys.push({
          property: "bpm_task_notice.proc_inst_id_",
          value: this.searchWfInstId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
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
        let beginDate = utils.formatDate(this.date[0].getTime()); //开始时间
        let endDate = utils.formatDate(this.date[1].getTime()); //结束时间
        querys.push({
          property: "bpm_task_notice.create_time_",
          value: [beginDate, endDate],
          group: "time",
          operation: "BETWEEN",
          relation: "AND"
        });
      }

      queryFilter = { pageBean: this.pagination, querys };
      this.$store
        .dispatch("storeProcess/getMyNoticeReadList", queryFilter)
        .then(() => {
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.tableData = "";
      this.searchWfInstId = "";
      this.searchSubject = "";
      this.date = "";
      this.TYPE_ID_ = "";
      this.search("find");
    },
    handleRowClick(row) {
      if (row.dataType == "1") {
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
            name: "groupMyRead",
            query: {
              instId: row.procInstId
            }
          });
        }
      } else {
        this.$router.push(
          "/myRead/" + row.procInstId + "/" + row.id + "/myReadType"
        );
      }
    },
    //子组件传值父组件(待办分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getMyNoticeReadList", pageBean)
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
    let pageBean = {
      pageBean: { page: "1", pageSize: "15", showTotal: "true" }
    }; //初次加载默认pageBean
    // 回填跳转详情时候缓存当前页面搜索条件
    if (this.$root.$data[`${this.$route.name}_searchParams`]) {
      const {
        searchWfInstId,
        searchSubject,
        TYPE_ID_,
        date
      } = this.$root.$data[`${this.$route.name}_searchParams`];
      this.searchWfInstId = searchWfInstId;
      this.searchSubject = searchSubject;
      this.TYPE_ID_ = TYPE_ID_;
      this.date = date;
      this.search("find");
    } else {
      this.$store
        .dispatch("storeProcess/getMyNoticeReadList", pageBean)
        .then(() => {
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

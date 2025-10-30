<template>
  <el-container>
    <el-main>
      <el-row :gutter="10">
        <el-col :span="6">
          <el-input
            size="medium"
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
          <span style="margin-left: 10px;margin-right:8px">分类</span>
          <el-select
            v-model="TYPE_ID_"
            placeholder="请选择"
            clearable
            filterable
            size="medium"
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
        <el-col :span="6">
          <span style="margin-right:8px;">创建时间</span>
          <el-date-picker
            v-model="date"
            type="datetimerange"
            style="width:76%;"
            align="right"
            size="medium"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            :default-time="['00:00:00', '23:59:59']"
            @change="setSearchParamsCatchByKey($event, 'date')"
          ></el-date-picker>
        </el-col>
        <el-col :span="4">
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
        border
        stripe
        style="width: 100%"
        header-cell-class-name="myRequest-header-row"
        row-class-name="myRequest-row"
        size="medium"
        v-loading.fullscreen.lock="fullscreenLoading"
        :default-sort="{ prop: 'status,createTime', order: 'descending' }"
      >
        <el-table-column
          type="index"
          width="50"
          align="center"
          label="序号"
        ></el-table-column>
        <af-table-column
          prop="id"
          align="center"
          label="流程编号"
        ></af-table-column>
        <af-table-column label="标题" show-overflow-tooltip>
          <template slot-scope="scope">
            <span
              class="myRequest-subject"
              @click="handleRowClick(scope.row)"
              >{{
                scope.row.subject || `【${scope.row.procDefName}】发起的草稿`
              }}</span
            >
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
          width="160"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.typeName || "其他" }}</span>
          </template>
        </af-table-column>
        <el-table-column
          prop="createTime"
          label="创建时间"
          align="center"
          width="150"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.createTime | dataFormat }}</span>
          </template>
        </el-table-column>
        <el-table-column width="110" align="center" label="状态">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status == 'revoke'" size="small"
              >撤回</el-tag
            >
            <el-tag v-if="scope.row.status == 'revokeToStart'" size="small"
              >撤回到发起人</el-tag
            >
            <el-tag v-if="scope.row.status == 'draft'" size="small"
              >草稿</el-tag
            >
            <el-tag v-if="scope.row.status == 'running'" size="small"
              >运行中</el-tag
            >
            <el-tag v-if="scope.row.status == 'end'" size="small">结束</el-tag>
            <el-tag v-if="scope.row.status == 'manualend'" size="small"
              >人工结束</el-tag
            >
            <el-tag v-if="scope.row.status == 'back'" size="small">驳回</el-tag>
            <el-tag v-if="scope.row.status == 'backToStart'" size="small"
              >驳回到发起人</el-tag
            >
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" fixed="right" width="100">
          <template slot-scope="scope">
            <el-button
              size="mini"
              type="danger"
              @click="deleteRequest(scope.row)"
              >删除</el-button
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
          :page-sizes="[10, 20, 50, 100]"
          :page-size="pagination.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
        ></el-pagination>
      </el-row>
    </el-footer>
    <el-dialog
      title="撤回到发起人"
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
  </el-container>
</template>

<script>
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";
import req from "@/request";
import TodoMixin from "@/components/flow/mixins/todoMixin";

export default {
  name: "myRequest",
  components: {
    FlowTree
  },
  mixins: [TodoMixin],
  data() {
    return {
      rows: [],
      tableData: "",
      searchSubject: "",
      searchWfInstId: "",
      date: "",
      fullscreenLoading: true,
      dialogFormVisible: false,
      opinion: "",
      currentTree: "",
      id: "",
      statusData: "",
      options: [
        {
          value: "",
          label: "全部"
        },
        {
          value: "revoke",
          label: "撤回"
        },
        {
          value: "draft",
          label: "草稿"
        },
        {
          value: "back",
          label: "驳回"
        },
        {
          value: "end",
          label: "结束"
        },
        {
          value: "running",
          label: "运行中"
        }
      ],
      pagination: { page: "1", pageSize: "10", showTotal: "true" },
      total: 0
    };
  },
  methods: {
    //选择状态查询
    statusChange(value) {
      this.statusData = value;
      this.search("find");
    },
    handleClose(done) {
      this.dialogFormVisible = true;
    },
    //逻辑删除流程实例
    deleteBpm(id) {
      this.$confirm("确认删除此流程?", "提示", {
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
        closeOnClickModal: false
      }).then(() => {
        this.$store.dispatch("storeProcess/restore", id).then(() => {
          this.search("find");
        });
      });
    },
    // 删除申请
    async deleteRequest(row) {
      const confirm = await this.$confirm(
        `删除${row.subject ||
          `【${row.procDefName}】发起的草稿`}后不可恢复，确定删除？`,
        "系统提示",
        {
          cancelButtonText: "取消",
          confirmButtonText: "确定",
          type: "warning",
          closeOnClickModal: false
        }
      );
      if (confirm === "confirm") {
        this.loading = true;
        const resp = await req
          .remove("${bpmRunTime}/runtime/instance/v1/removeInstance", {
            id: row.id,
            dataType: row.dataType,
            status: row.status
          })
          .then(response => response.data)
          .catch(e => e.data)
          .finally(() => (this.loading = false));
        if (resp.state) {
          this.search();
          this.$message.success("删除成功！");
        }
      }
    },
    //终止流程
    doEndProcessById(id) {
      this.$confirm("确认终止此流程?", "提示", {
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
        closeOnClickModal: false
      }).then(() => {
        this.$store.dispatch("storeProcess/doEndProcessById", id).then(() => {
          this.search("find");
        });
      });
    },
    //删除草稿
    deleteDraft(id) {
      this.$store.dispatch("storeProcess/removeDraftById", id).then(() => {
        this.search("find");
      });
    },
    //撤回到发起人
    handleRevoke(id, status) {
      if (status == "revokeToStart") {
        this.$message.warning("已撤回，不能再撤回");
        return false;
      }
      this.dialogFormVisible = true;
      this.id = id;
    },
    saveRevoke() {
      /*if (this.opinion == "") {
        this.$message.warning("请填写撤回意见");
        return false;
      }*/
      let data = {
        instanceId: this.id,
        isHandRevoke: false,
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
      // this.$store.dispatch("storeProcess/setPaginationSize", size);
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      // this.$store.dispatch("storeProcess/setPaginationPageNum", currentPage);
      this.pagination.page = currentPage;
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
    async search(str) {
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
      if (this.statusData != "" && this.date != "" && this.date != null) {
        group = "time";
      }
      if (this.date != null && this.date != "") {
        beginDate = utils.formatDate(this.date[0].getTime());
        endDate = utils.formatDate(this.date[1].getTime());
      }
      if (this.tableData) {
        querys.push({
          property: "proc_def_name_",
          value: this.tableData,
          group: "main",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "subject_",
          value: this.tableData,
          group: "main",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "id_",
          value: this.tableData,
          group: "main",
          operation: "LIKE",
          relation: "OR"
        });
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
          property: "id_",
          value: this.searchWfInstId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (beginDate && endDate) {
        querys.push({
          property: "t.create_time_",
          value: [beginDate, endDate],
          group: group,
          operation: "BETWEEN",
          relation: "AND"
        });
      }

      if (this.statusData) {
        querys.push({
          property: "status_",
          value: this.statusData,
          group: "status",
          operation: "LIKE",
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
      // }
      queryFilter = { pageBean: this.pagination, querys };

      await this.getData(queryFilter);
    },
    //重置
    reset() {
      this.tableData = "";
      this.statusData = "";
      this.date = "";
      this.search("find");
    },
    handleRowClick(row) {
      // 是否为草稿
      if (row.status === "draft") {
        const path =
          row.dataType === "1"
            ? `/flowStart?flowKey=${row.procDefKey}&draftId=${row.procDefId}` // PUMA
            : "/start/" + row.procDefId + "/" + row.id; // WFMS
        this.$router.push(path);
      } else {
        const params =
          row.dataType === "1"
            ? {
                name: "flowInst",
                query: {
                  instId: row.id
                } // PUMA
              }
            : { path: "/inst/" + row.id + "/request" }; // WFMS
        this.$router.push(params);
      }
    },
    //子组件传值父组件(我的请求分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getMyRequestByPagination", pageBean)
          .then(() => {
            //页面加载调用myRequest.js里面的分页方法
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
    async getData(queryFilter) {
      const resp = await req
        .post(
          "${bpmRunTime}/runtime/instance/v1/draftProcessInstancePage",
          queryFilter
        )
        .then(r => r.data)
        .catch(e => e.data)
        .finally(() => {
          this.fullscreenLoading = false;
        });
      if (resp.status) {
        this.rows = resp.data.rows;
        this.total = resp.data.total;
      }
    }
  },
  created() {
    //初次加载默认pageBean
    this.pagination.page = 1;
    this.pagination.pageSize = 10;
    let pageBean = {
      pageBean: this.pagination
    };
    // 回填跳转详情时候缓存当前页面搜索条件
    if (this.$root.$data[`${this.$route.name}_searchParams`]) {
      const { TYPE_ID_, date, searchSubject } = this.$root.$data[
        `${this.$route.name}_searchParams`
      ];
      this.searchSubject = searchSubject;
      this.TYPE_ID_ = TYPE_ID_;
      this.date = date;
      this.search("find");
    } else {
      this.getData(pageBean);
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.myRequest-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.myRequest-row {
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

.myRequest-subject {
  cursor: pointer;
}

.myRequest-subject {
  color: #2761ff;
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

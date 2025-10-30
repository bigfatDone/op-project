<template>
  <div>
    <el-form ref="form" :model="form" :inline="true">
      <el-form-item label="申请类型">
        <el-select v-model="form.processKey" placeholder="请选择" clearable="">
          <el-option
            v-for="item in flowKeyList"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="form.instStatus" placeholder="请选择" clearable>
          <el-option
            v-for="item in statusList"
            :label="item.name"
            :value="item.code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input
          style="width: 300px"
          v-model="form.searchKey"
          clearable
          placeholder="输入单据编号关键词进行搜索"
        ></el-input>
      </el-form-item>
      <el-form-item label="申请日期">
        <el-date-picker
          v-model="form.applyTime"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="['00:00:00', '23:59:59']"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchList">查询</el-button>
      </el-form-item>
    </el-form>
    <el-table
      ref="tableData"
      :data="tableData.list"
      :height="tableDataHeight()"
      border
    >
      <el-table-column
        v-for="(item, index) in tableKeyList"
        :fixed="item.fixed"
        :key="index"
        :type="item.type"
        :prop="item.prop"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="scope">
          <div v-if="item.prop === 'instStatus'">
            {{ statusMap[scope.row[item.prop]] }}
          </div>
          <div v-else-if="item.prop === 'operate'">
            <el-button
              v-if="scope.row.instStatus === 'draft'"
              type="text"
              size="small"
              @click="handleFlow(scope.row)"
              >发起申请</el-button
            >
            <!--            状态=驳回且节点=商场发起申请-->
            <el-button
              v-if="
                (['backToStart', 'back'].includes(scope.row.instStatus) &&
                  scope.row.nodeNames === '商场发起申请') ||
                  scope.row.instStatus === 'draft'
              "
              type="text"
              size="small"
              @click="handleDeleteFlow(scope.row)"
              >删除</el-button
            >
            <el-button
              v-if="scope.row.instStatus !== 'draft'"
              type="text"
              size="small"
              @click="handleFlow(scope.row)"
              >查看</el-button
            >
          </div>
          <div v-else-if="item.prop === 'index'">{{ scope.$index + 1 }}</div>
          <div
            v-else-if="['benefitCost', 'marketBearCost'].includes(item.prop)"
          >
            {{ scope.row[item.prop] ? scope.row[item.prop].toFixed(2) : "" }}
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-if="showPagination"
      class="tablePagination"
      @size-change="tabSizeChange"
      @current-change="tabCurrentChange"
      :current-page="form.pageBean.page"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size="form.pageBean.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="tableData.total"
    >
    </el-pagination>
  </div>
</template>

<script>
export default {
  name: "showroomApplyList",
  data() {
    return {
      form: {
        orgBelongMarketClassify: "",
        classifyList: [],
        processKey: "",
        applyTime: "",
        applyEndDate: "",
        applyStartDate: "",
        instStatus: "",
        searchKey: "",
        pageBean: {
          page: 1,
          pageSize: 10,
          showTotal: true
        }
      },
      flowKeyList: [
        {
          label: "展厅参观申请单",
          value: "ztcgsqlc"
        },
        {
          label: "团购使用展厅申请单",
          value: "zttgsqlc"
        }
      ],
      statusList: [
        { name: "草稿", code: "draft", type: "info" },
        { name: "运行中", code: "running", type: "success" },
        { name: "驳回", code: "back", type: "danger" },
        { name: "驳回到发起人", code: "backToStart", type: "danger" },
        { name: "结束", code: "end", type: "info" }
      ],
      tableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "80" },
        { prop: "documentNo", label: "单据编号" },
        { prop: "orgBelongClassifyName", label: "申请事业部" },
        { prop: "applyType", label: "申请类型" },
        { prop: "visitReason", label: "参观事由" },
        { prop: "applyDate", label: "申请时间" },
        { prop: "instStatus", label: "状态" },
        { prop: "assigneeName", label: "当前处理人" },
        { prop: "operate", label: "操作" }
      ],
      tableData: {
        list: [],
        total: 0
      },
      statusMap: {
        draft: "草稿",
        back: "驳回",
        end: "结束",
        running: "运行中",
        manualend: "人工结束",
        revokeToStart: "驳回发起人"
      },
      showPagination: true
    };
  },
  methods: {
    tableDataHeight() {
      if (this.$refs.tableData) {
        const topHeight = this.$refs.tableData.$el.offsetTop;
        return `calc(100vh - ${topHeight}px - 50px)`;
      }
    },
    handleFlow(row) {
      if (row.instStatus === "draft") {
        this.$router.push(
          "/start/" + row.processId + "/" + row.instId + "?name=changeSent"
        );
      } else {
        this.$router.push("/inst/" + row.instId + "/request");
      }
    },
    handleDeleteFlow(row) {
      this.$confirm("是否删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$http
            .remove(
              "${bpmRunTime}/runtime/instance/v1/remove?ids=" + row.instId
            )
            .then(res => {
              if (res.data.state) {
                this.getListData();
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
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除"
          });
        });
    },
    viewInstances(row) {
      this.$router.push("/inst/" + row.ID_ + "/request");
    },
    tabSizeChange: function(val) {
      this.form.pageBean.page = 1;
      this.form.pageBean.pageSize = val;
      this.getListData();
    },
    tabCurrentChange: function(val) {
      this.form.pageBean.page = val;
      this.getListData();
    },
    searchList() {
      this.form.pageBean.page = 1;
      this.getListData();
    },
    getListData() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.showPagination = false;
      if (this.form.applyTime) {
        this.form.applyStartDate = this.form.applyTime[0];
        this.form.applyEndDate = this.form.applyTime[1];
      } else {
        this.form.applyStartDate = "";
        this.form.applyEndDate = "";
      }
      sessionStorage.setItem(
        "showroomApplyListParams",
        JSON.stringify(this.form)
      );
      this.$store
        .dispatch("showroom/actionShowroom", {
          data: this.form,
          ajaxName: "myShowrommApplyList"
        })
        .then(res => {
          loading.close();
          this.showPagination = true;
          this.isEnterCreated = false;
          if (res.status === 200) {
            this.tableData.list = res.data.data.rows;
            this.tableData.total = res.data.data.total;
            this.$nextTick(() => {
              this.$refs.tableData.doLayout();
            });
          }
        });
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (!["instStart", "inst"].includes(from.name)) {
        sessionStorage.removeItem("showroomApplyListParams");
      }
      if (sessionStorage.getItem("showroomApplyListParams")) {
        vm.form = JSON.parse(sessionStorage.getItem("showroomApplyListParams"));
      }
      vm.getListData();
    });
  }
};
</script>

<style scoped>
.tablePagination {
  text-align: right;
}
</style>

<template>
  <el-container>
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main style="padding-top:0;">
        <el-table
          :data="rows"
          :max-height="maxHeight"
          stripe
          border
          style="width: 100%"
          header-cell-class-name="todo-header-row"
          row-class-name="todo-row"
          size="medium"
          v-loading.fullscreen.lock="fullscreenLoading"
          @selection-change="handleChecked"
        >
          <el-table-column
            type="selection"
            sortable
            width="50"
          ></el-table-column>
          <el-table-column
            type="index"
            sortable
            width="50"
            label="序号"
          ></el-table-column>
          <af-table-column prop="bpmProInstSubject" label="待办事项标题">
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.bpmProInstSubject }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column prop="bpmProInstId" label="编号"></af-table-column>
          <af-table-column prop="bpmTaskName" label="任务名称">
          </af-table-column>
          <af-table-column prop="djsType" label="点将类型" width="160">
            <template v-slot="{ row }">
              <div
                class="cell"
                v-show="row.djsType == s.key"
                v-for="s in djsTypeArray"
                :key="s.key"
              >
                {{ s.name }}
              </div>
            </template>
          </af-table-column>
          <af-table-column prop="orgName" label="申请商场"></af-table-column>
          <af-table-column prop="orgId" label="商场组织编码"></af-table-column>
          <af-table-column
            prop="qualfiedNames"
            label="待处理人"
          ></af-table-column>
          <af-table-column prop="bpmProInstStatus" label="实例状态">
            <template v-slot="{ row }">
              <div
                class="cell"
                v-show="row.bpmProInstStatus == s.value"
                :type="s.type"
                v-for="s in statusArray"
                :key="s.value"
              >
                {{ s.text }}
              </div>
            </template>
          </af-table-column>
          <af-table-column prop="bpmTaskStatus" label="任务状态">
            <template v-slot="{ row }">
              <div
                class="cell"
                v-show="row.bpmTaskStatus == s.value"
                :type="s.type"
                v-for="s in taskStatusArray"
                :key="s.value"
              >
                {{ s.text }}
              </div>
            </template>
          </af-table-column>
          <af-table-column prop="bpmProInstCreateTime" label="发起时间">
            <template v-slot="{ row }">
              {{ row.bpmProInstCreateTime | dataFormat }}
            </template>
          </af-table-column>
          <el-table-column
            label="操作"
            align="center"
            width="180"
            fixed="right"
          >
            <template v-slot="{ row }">
              <el-button type="primary" size="mini" @click="handleRowClick(row)"
                >处理</el-button
              >
              <el-button
                type="primary"
                size="mini"
                v-if="row.bpmProInstStatus == 'draft'"
                @click="deleteDraft(row.bpmProInstId)"
                >删除
              </el-button>
              <el-button
                size="mini"
                type="primary"
                v-if="
                  (row.bpmTaskStatus == 'BACK' ||
                    row.bpmProInstStatus == 'back' ||
                    row.bpmProInstStatus == 'backToStart') &&
                    row.bpmTaskName.includes('经销商发起')
                "
                @click="deleteInstr(row.bpmProInstId)"
                >删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-footer height="45px">
          <el-row type="flex" justify="end">
            <el-pagination
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              :current-page="pagination.page"
              :page-sizes="[10, 20, 30, 40]"
              :page-size="pagination.pageSize"
              layout="total, sizes, prev, pager, next, jumper"
              :total="pagination.total"
            >
            </el-pagination>
          </el-row>
        </el-footer>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";

export default {
  name: "MyDjPendingTask",
  props: [],
  components: {},
  data() {
    return {
      maxHeight: 400,
      fullscreenLoading: true,
      checkBoxData: [],
      rows: [],
      querys: [],
      djsTypeArray: [],
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        },
        { text: "草稿", value: "draft", type: "info" },
        { text: "驳回", value: "back", type: "danger" },
        {
          text: "驳回",
          value: "backToStart",
          type: "danger"
        },
        { text: "撤销", value: "cancel", type: "warning" },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        },
        { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      taskStatusArray: [
        { text: "待办", value: "NORMAL", type: "success" },
        { text: "流转", value: "TRANSFORMED", type: "success" },
        { text: "征询", value: "TRANSFORMEDINQU", type: "success" },
        { text: "转办", value: "DELIVERTO", type: "success" },
        { text: "跟踪", value: "FOLLOW", type: "success" },
        { text: "沟通", value: "COMMU", type: "success" },
        { text: "驳回", value: "BACK", type: "success" },
        { text: "加签", value: "ADDSIGN", type: "success" },
        { text: "委托", value: "AGENT", type: "success" }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
        showTotal: true
      }
    };
  },
  computed: mapState({}),
  mounted() {
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.djsTypeArray = res["djlx"];
    });
  },
  methods: {
    deleteInstr(instId) {
      this.$confirm("是否确定删除点将单?", "提示", {
        confirmButtonText: "是",
        cancelButtonText: "否",
        type: "warning"
      })
        .then(() => {
          this.$http
            .remove("${bpmRunTime}/runtime/instance/v1/remove?ids=" + instId)
            .then(res => {
              if (res.data.state) {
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
            });
        })
        .catch(() => {});
    },
    deleteDraft(instId) {
      this.$confirm("是否删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$http
            .remove(
              "${bpmRunTime}/runtime/instance/v1/removeDraftById?ids=" + instId
            )
            .then(res => {
              if (res.data.state) {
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
            });
        })
        .catch(() => {
          this.$message({
            type: "info",
            message: "已取消删除"
          });
        });
    },
    handleRowClick(row) {
      switch (row.bpmProInstStatus) {
        case "draft":
          this.$router.push(
            "/start/" + row.bpmProInstProcDefId + "/" + row.bpmProInstId
          );
          break;
        default:
          if (row.bpmTaskId) {
            this.$router.push("/task/" + row.bpmTaskId + "/0");
          }
          break;
      }
    },
    handleChecked(value) {
      this.checkBoxData = value;
    },
    //Loading 加载中
    openFullScreen() {
      this.fullscreenLoading = true;
    },
    // 查询
    search(querys, resetPage) {
      if (querys) {
        this.querys = querys;
      }
      if (resetPage) {
        this.pagination = {
          page: 1,
          pageSize: 10,
          total: 0,
          showTotal: true
        };
      }
      this.openFullScreen();
      let queryFilter = {
        pageBean: this.pagination,
        querys: [
          {
            property: "bpm_pro_inst_status_",
            value: "end",
            operation: "NOT_EQUAL",
            relation: "AND"
          }
        ]
      };
      queryFilter.querys = queryFilter.querys.concat(this.querys);
      this.$http
        .post("${portal}/assp/djApplyBase/v1/getMyDjTask", queryFilter)
        .then(res => {
          this.rows = res.data.rows;
          this.pagination.page = res.data.page;
          this.pagination.pageSize = res.data.pageSize;
          this.pagination.total = res.data.total;
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    }
  },
  created() {
    this.search();
    setTimeout(() => {
      if (window.innerHeight) {
        this.maxHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.maxHeight = document.body.clientHeight;
      }
      this.maxHeight = this.maxHeight - (window !== top ? 125 : 250);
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
	color: #2761ff;
}

.el-dropdown {
	vertical-align: top;
}

.el-dropdown + .el-dropdown {
	margin-left: 15px;
}

.el-icon-arrow-down {
	font-size: 12px;
}
</style>

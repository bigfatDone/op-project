<template>
  <el-container class="list_main_content">
    <el-aside width="200px">
      <b class="top-title el-icon-menu"> 新建流程分类</b>
      <FlowTree ref="FlowTree" @currentTree="getCurrent"></FlowTree>
    </el-aside>
    <el-container style="border-left:1px solid #E7EAEC">
      <el-main>
        <el-row>
          <el-col :span="24">
            <el-input
              size="medium"
              style="width:240px;"
              clearable
              placeholder="流程名称"
              prefix-icon="el-icon-search"
              v-model="tableData"
              @keyup.enter.native="searchEnterFun"
            ></el-input>
            <span style="margin-left: 20px;margin-right:8px">到达时间</span>
            <el-date-picker
              v-model="date"
              type="datetimerange"
              align="right"
              size="medium"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              :default-time="['00:00:00', '23:59:59']"
            >
            </el-date-picker>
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
          header-cell-class-name="flowList-header-row"
          row-class-name="flowList-row"
          size="medium"
          v-loading.fullscreen.lock="fullscreenLoading"
          :default-sort="{ prop: 'createTime', order: 'descending' }"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          ></el-table-column>
          <el-table-column
            label="流程名称"
            show-overflow-tooltip
            align="center"
          >
            <template slot-scope="scope">
              <span
                class="flowList-subject"
                @click="handleRowClick(scope.row)"
                >{{ scope.row.name }}</span
              >
            </template> </el-table-column
          >>
          <el-table-column
            prop="defKey"
            label="流程key"
            align="center"
            width="150"
          ></el-table-column>
          <el-table-column
            prop="desc"
            label="流程描述"
            align="center"
            width="250"
          ></el-table-column>
          <el-table-column
            label="创建时间"
            show-overflow-tooltip
            align="center"
            width="180"
          >
            <template slot-scope="scope">
              <span>{{
                scope.row.createTime | dateformat("yyyy-MM-dd hh:mm:ss")
              }}</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" align="center" width="100">
            <template slot-scope="scope">
              <el-tag v-if="scope.row.status == 'draft'" size="small"
                >草稿</el-tag
              >
              <el-tag v-if="scope.row.status == 'deploy'" size="small"
                >发布</el-tag
              >
              <el-tag v-if="scope.row.status == 'draft'" size="small"
                >禁用</el-tag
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
    </el-container>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
import FlowTree from "@/components/flow/flowTree.vue";
import utils from "@/utils.js";

export default {
  name: "flowList",
  components: {
    FlowTree
  },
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
      if (this.tableData == "" && (this.date == "" || this.date == null)) {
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
        if (this.tableData != "" && (this.date != "" && this.date != null)) {
          group = "time";
        }
        if (this.date != null && this.date != "") {
          beginDate = utils.formatDate(this.date[0].getTime());
          endDate = utils.formatDate(this.date[1].getTime());
        }
        if (this.currentTree != "") {
          querys = [
            {
              property: "type_id_",
              value: this.currentTree,
              group: "typeId",
              operation: "IN",
              relation: "AND"
            },
            {
              property: "name",
              value: this.tableData,
              group: "main",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "create_time_",
              value: [beginDate, endDate],
              group: group,
              operation: "BETWEEN",
              relation: "AND"
            }
          ];
        } else {
          querys = [
            {
              property: "name_",
              value: this.tableData,
              group: "main",
              operation: "LIKE",
              relation: "OR"
            },
            {
              property: "create_time_",
              value: [beginDate, endDate],
              group: group,
              operation: "BETWEEN",
              relation: "AND"
            }
          ];
        }
      }
      queryFilter = { pageBean: this.pagination, querys };
      this.$store
        .dispatch("storeProcess/getFlowListByPagination", queryFilter)
        .then(() => {
          this.fullscreenLoading = false;
        });
    },
    //重置
    reset() {
      this.tableData = "";
      this.date = "";
      this.search("find");
    },

    handleRowClick(row) {
      if (!row.leaders || row.leaders.length == 0) {
        this.$router.push("/agentStart/" + row.id + "/0");
      } else {
        let html =
          "<select ref=" +
          Math.random() +
          ' id="approvalLeaderSelect" style="width: 200px;height: 30px;border-radius: 4px;margin: 20px 70px;" ><option value="">请选择</option>';
        row.leaders.forEach(identity => {
          html +=
            '<option value="' +
            identity.id +
            '">' +
            identity.name +
            "</option>";
        });
        html += "</select>";
        let this_ = this;
        this.$alert(html, "选择发起人", {
          dangerouslyUseHTMLString: true,
          beforeClose: function(action, instance, done) {
            if (action == "confirm") {
              let se = document.getElementById("approvalLeaderSelect");
              if (se.selectedIndex == 0) {
                this.$message.warning("请选择一个发起人");
              } else {
                instance.close();
                this_.$router.push(
                  "/agentStart/" + row.id + "/" + se[se.selectedIndex].value
                );
              }
            } else {
              instance.close();
            }
          }
        });
      }
    },
    //子组件传值父组件(新建流程分类查询)
    getCurrent(data) {
      if (data.id == 6) {
        this.openFullScreen();
        let pageBean = { pageBean: this.pagination };
        this.$store
          .dispatch("storeProcess/getFlowListByPagination", pageBean)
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
      pageBean: { page: "1", pageSize: "10", showTotal: "true" }
    }; //初次加载默认pageBean
    this.$store
      .dispatch("storeProcess/getFlowListByPagination", pageBean)
      .then(() => {
        //页面加载调用tudo.js里面的分页方法
        this.fullscreenLoading = false;
      });
  }
};
</script>

<style lang="stylus" scoped>
.el-table >>> th.flowList-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

.el-table >>> tr.flowList-row {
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

.flowList-subject {
  cursor: pointer;
}

.flowList-subject {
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

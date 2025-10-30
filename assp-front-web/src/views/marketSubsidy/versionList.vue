<template>
  <div class="acticity-list" v-loading="loading">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        @update:params="update"
        ref="searchArea"
      >
        <template #button>
          <div>
            <el-button
              type="primary"
              size="small"
              @click="onShowApproveList({ isCompare: true })"
              >全部处理记录</el-button
            >
          </div>
        </template>
      </search-area>
    </div>
    <div>
      <el-table
        :data="tableData"
        border
        ref="multipleTable"
        height="500px"
        style="width: 100%;"
      >
        <el-table-column prop="projectName" align="center" label="补贴项目名称">
        </el-table-column>
        <el-table-column prop="status" label="状态" align="center">
          <template slot-scope="scope">
            <span :style="{ color: statusColor[scope.row.status] }">{{
              statusName[scope.row.status]
            }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="versionNo" align="center" label="版本号">
          <template slot-scope="scope">
            <el-link @click="handleClick(scope.row)" type="primary"
              >{{ scope.row.versionNo }}
            </el-link>
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdator" align="center" label="更新人">
        </el-table-column>
        <el-table-column prop="lastUpdateDt" label="更新时间" align="center">
        </el-table-column>
        <el-table-column prop="auditName" label="审核人" align="center">
        </el-table-column>
        <el-table-column prop="auditDt" label="审核时间" align="center">
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="viewHandle(scope.row)"
              >查看处理记录</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <approve-list ref="ApproveList"></approve-list>
  </div>
</template>
<script>
import SearchArea from "@/components/list/SearchArea.vue";
import { defineComponent } from "vue-demi";
import ApproveList from "./components/ApproveList";

export default defineComponent({
  components: {
    SearchArea,
    ApproveList
  },
  data() {
    return {
      loading: false,
      tableData: [],
      paramsConfig: [
        {
          formType: "input",
          placeholder: "输入版本号关键字",
          key: "versionNo",
          type: "base"
        },
        {
          formType: "input",
          placeholder: "输入更新人姓名关键词",
          key: "lastUpdator",
          type: "base"
        }
      ],
      statusName: {
        0: "草稿",
        1: "待确认",
        2: "已审批",
        3: "待审批",
        4: "驳回"
      },
      statusColor: {
        0: "green",
        1: "red",
        2: "black",
        3: "red",
        4: "red"
      },
      projectKey: "",
      searchParams: {
        versionNo: "",
        projectKey: "",
        lastUpdator: ""
      }
    };
  },
  methods: {
    search() {
      this.loading = true;
      this.$store
        .dispatch(
          "subsidyMarketing/getSubsidiesProjectList",
          Object.assign(this.searchParams, { projectKey: this.projectKey })
        )
        .then(res => {
          this.loading = false;
          this.tableData = res.data.data;
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 查看处理记录
    viewHandle(row) {
      this.$refs.ApproveList.onShow(
        Object.assign({ id: row.id, type: "one", isCompare: true })
      );
    },
    handleClick(row) {
      let query = { id: row && row.id };
      this.$router.push({
        path: `marketSubsidyDetail/view/one/one`,
        query
      });
    },
    update(val) {
      this.searchParams = val;
    },
    onShowApproveList(params = {}) {
      this.$refs.ApproveList.onShow(
        Object.assign({ id: this.$route.query.id }, params)
      );
    }
  },
  created() {
    this.projectKey = this.$route.query.projectKey;
    this.search();
  }
});
</script>
<style lang="scss" scoped>
.buttonSection {
  margin-bottom: 20px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>

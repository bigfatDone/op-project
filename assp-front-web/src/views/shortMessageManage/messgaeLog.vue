<template>
  <el-container>
    <el-main>
      <keep-alive>
        <search-area
          :params.sync="searchParams"
          :paramsConfig="paramsConfig"
          @handle-search="search"
          @handle-select="handleSelect"
          :showAdvanceBtn="false"
        >
        </search-area>
      </keep-alive>
      <div class="content">
        <el-table
          :data="tableData"
          border
          style="width: 100%"
          height="70vh"
          header-cell-class-name="header-row"
          size="medium"
        >
          <el-table-column label="操作" width="250" fixed="left">
            <template v-slot="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="examine(row, 'view')"
                >查看</el-button
              >
              <el-button
                type="primary"
                v-if="role.some(val => val.authority === 'DealerMeeting-admin')"
                size="small"
                :disabled="row.nodeNames === null"
                @click="examine(row, 'audit')"
                >审核</el-button
              >
              <el-button
                type="primary"
                size="small"
                @click="listCriteriaQuery(row)"
                >发送情况
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="当前节点" prop="nodeNames" align="center">
            <template slot-scope="scope">
              {{ scope.row.nodeNames }}
              <span v-if="scope.row.nodeNames === null">流程已结束</span>
            </template>
          </el-table-column>
          <el-table-column
            label="提交状态"
            prop="status"
            width="120px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-tag :type="Number(row.status) > 3 ? 'success' : 'warning'">{{
                row.status | showStatusName
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="提交数量" prop="submitSum" align="center">
            <template v-slot="{ row }">
              <el-dropdown placement="top">
                <el-tag>{{ row.submitSum }}</el-tag>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-for="list in JSON.parse(row.sendTarget)"
                    :key="list.id"
                    >{{ list.name }}：{{ list.phone }}</el-dropdown-item
                  >
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
          <el-table-column
            label="提交者"
            prop="submitter"
            align="center"
          ></el-table-column>
          <el-table-column label="提交时间" prop="submitTime" align="center">
            <template v-slot="{ row }">
              {{ row.submitTime | dateformat("yyyy-MM-dd HH:mm:ss") }}
            </template>
          </el-table-column>
          <el-table-column
            label="模板名称"
            prop="subject"
            align="center"
          ></el-table-column>
          <el-table-column label="内容" prop="content"></el-table-column>
        </el-table>
        <el-dialog title="发送情况" :visible.sync="messageStatusDialog">
          <el-table :data="messageStatusTable">
            <el-table-column
              property="phone"
              label="手机号"
              width="150"
            ></el-table-column>
            <el-table-column
              property="statusDesc"
              label="发送状态"
              width="200"
            ></el-table-column>
            <el-table-column property="lastUpdateDt" label="状态更新时间">
              <template v-slot="{ row }">
                {{ row.lastUpdateDt | dateformat("yyyy-MM-dd HH:mm:ss") }}
              </template>
            </el-table-column>
            <el-table-column
              property="smsLength"
              label="计费条数"
            ></el-table-column>
          </el-table>
        </el-dialog>
        <el-pagination
          class="pagination"
          :page-size="params.pageBean.pageSize"
          :current-page.sync="params.pageBean.page"
          :pager-count="5"
          @current-change="getData()"
          layout="total, prev, pager, next, jumper"
          :total="params.pageBean.total"
        >
        </el-pagination>
      </div>
    </el-main>
  </el-container>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import { getAsspApiParams } from "@/helper";
import { mapState } from "vuex";

export default {
  components: {
    SearchArea
  },
  filters: {
    showStatusName(val) {
      const nameList = ["未提交", "已提交"];
      if (val) {
        return nameList[val];
      }
      return "";
    }
  },
  computed: mapState({
    role: state => state.login.currentUser.authorities || {}
  }),
  data: function() {
    return {
      tableData: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "请选择应用",
          key: "MEETING_ID_",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "请选择节点",
          key: "NODE_NAMES_",
          type: "base",
          options: [
            {
              label: "短信审核员审核",
              value: "短信审核员审核"
            }
          ]
        },
        {
          formType: "select",
          placeholder: "请选择状态",
          key: "STATUS_",
          type: "base",
          options: [
            {
              label: "未提交",
              value: "0"
            },
            {
              label: "已提交",
              value: "1"
            }
          ]
        },
        {
          formType: "input",
          placeholder: "请输入关键字",
          // key: "",
          query: "CONTENT_",
          type: "base",
          canSearch: true
        }
      ],
      params: {
        pageBean: { page: 1, pageSize: 10, total: 0 },
        querys: []
      },
      currentMeetingId: "",
      currentTaskId: "",
      dialogFormVisible: false,
      status: "4",
      id: "",
      ids: [],
      changeStatusType: "",
      list: [],
      lists: [],
      searchParams: {},
      messageStatusDialog: false,
      messageStatusTable: []
    };
  },
  watch: {
    currentMeetingId(val, old) {
      if (val) {
        sessionStorage.setItem("meetingInfo", val);
      }
    },
    $route(to) {
      if (to.query) {
        this.getData();
      }
    }
  },
  methods: {
    // 搜索
    search(param) {
      this.getData(param);
    },
    handleSelect(param) {
      if (param.key === "MEETING_ID_") {
        this.currentMeetingId = param.val;
      }
    },
    // 审核
    examine(row, type) {
      const { proInstId, taskId } = row;
      let handleType = taskId ? taskId : proInstId;
      if (type === "view") {
        this.$router.push("/inst/" + proInstId + "/request");
      } else {
        this.$router.push("/task/" + handleType + "/0");
      }
    },
    getData(querysObj) {
      this.loading = true;
      let querys = [];
      if (querysObj !== undefined) {
        let paramsObj = JSON.parse(JSON.stringify(querysObj));
        if (paramsObj.keyWordAttr) {
          let keyWord = paramsObj.keyWordAttr;
          let keyWordVal = paramsObj.keyWord;
          keyWord.forEach(element => {
            querys.push(
              getAsspApiParams(element, keyWordVal, "queryStr", "LIKE", "OR")
            );
          });
          delete paramsObj.keyWordAttr;
          delete paramsObj.keyWord;
          for (const key in paramsObj) {
            if (paramsObj[key] !== "") {
              querys.unshift(
                getAsspApiParams(key, paramsObj[key], "main", "LIKE", "AND")
              );
            }
          }
        } else {
          for (const key in paramsObj) {
            if (paramsObj[key] !== "") {
              querys.push(
                getAsspApiParams(key, paramsObj[key], "main", "LIKE", "AND")
              );
            }
          }
        }
      } else {
        querys.push(getAsspApiParams("TYPE_", "1", "mian", "LIKE", "OR"));
      }
      this.params.querys = querys;
      this.$store
        .dispatch("shortMessageManage/messageApplyList", this.params)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            this.tableData = res.data.rows;
            this.params.pageBean = {
              page: res.data.page,
              pageSize: res.data.pageSize,
              total: res.data.total
            };
          }
        });
    },
    listCriteriaQuery(row) {
      this.messageStatusDialog = true;
      let params = {
        businessId: row.id
      };
      this.$store
        .dispatch("shortMessageManage/listCriteriaQuery", params)
        .then(res => {
          if (res.status) {
            this.messageStatusTable = res.data.data.records;
          }
        });
    }
  },
  mounted() {
    this.getData();
  }
};
</script>
<style lang="scss" scoped>
.content {
  margin-top: 1em;
  .is {
    font-size: 24px;
    color: green;
  }
  .is-not {
    font-size: 24px;
    color: red;
  }
}
.el-table ::v-deep th.header-row {
  background-color: #fafafa;
  font-size: 13px;
}
.pagination {
  float: right;
}
</style>

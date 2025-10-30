<template>
  <el-container>
    <el-main class="conference-management">
      <search-area
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showAdvanceBtn="true"
      >
        <template v-slot:button>
          <el-button
            type="primary"
            size="small"
            @click="createConference"
            v-if="hasPermission('meeting_create')"
            >新建会议</el-button
          >
        </template>
      </search-area>
      <div class="content">
        <el-table
          :data="tableData"
          header-cell-class-name="header-row"
          size="medium"
          v-loading="loading"
          border
          style="width: 100%"
        >
          <el-table-column label="操作" min-width="300px;" fixed="left">
            <template v-slot="{ row }">
              <el-button
                type="primary"
                size="small"
                @click="edit(row.id)"
                :disabled="!hasPermission('meeting_edit')"
                >编辑</el-button
              >
              <el-button
                type="primary"
                size="small"
                @click="checkPersons(row)"
                v-if="hasPermission('meeting_checkPerson')"
                >查看活动人员</el-button
              >
              <el-dropdown style="margin-left:8px;" @command="handleCommand">
                <el-button type="primary" size="small">
                  更多<i class="el-icon-arrow-down el-icon--right"></i>
                </el-button>
                <el-dropdown-menu slot="dropdown">
                  <el-dropdown-item
                    v-if="hasPermission('meeting_unShow')"
                    :command="{
                      type: 'show',
                      id: row.id,
                      show: row.show === 1 ? 0 : 1
                    }"
                  >
                    <span v-if="row.show === 0">展示</span>
                    <span v-else>隐藏</span>
                  </el-dropdown-item>
                  <el-dropdown-item
                    v-if="hasPermission('meeting_publish')"
                    :command="{
                      type: 'publish',
                      id: row.id,
                      publish: 1
                    }"
                    >发布</el-dropdown-item
                  >
                  <el-dropdown-item
                    v-if="hasPermission('meeting_deleted')"
                    :command="{
                      type: 'deleted',
                      id: row.id
                    }"
                    >删除
                  </el-dropdown-item>
                </el-dropdown-menu>
              </el-dropdown>
            </template>
          </el-table-column>
          <el-table-column
            label="会议名称"
            width="180"
            prop="subject"
            align="center"
            fixed
          ></el-table-column>
          <el-table-column label="关联流程" prop="flowDefName">
            <template slot-scope="scope">
              {{ scope.row.flowDefKey | translateFlowName }}
            </template>
          </el-table-column>
          <el-table-column
            label="状态"
            prop="status"
            width="120"
            align="center"
          >
            <template v-slot="{ row }">
              <el-tag :type="Number(row.status) > 2 ? 'success' : 'warning'">{{
                row.status | showStatusName
              }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="是否发布" prop="publish" align="center">
            <template v-slot="{ row }">
              <i class="is el-icon-circle-check" v-if="row.publish === 1"></i>
              <i class="is-not el-icon-circle-close" v-else></i>
            </template>
          </el-table-column>
          <el-table-column label="是否展示" prop="show" align="center">
            <template v-slot="{ row }">
              <i class="is el-icon-circle-check" v-if="row.show === 1"></i>
              <i class="is-not el-icon-circle-close" v-else></i>
            </template>
          </el-table-column>
          <el-table-column label="报名时间" prop="sigUpTime" width="200">
            <template v-slot="{ row }">
              <span>{{ row.applyStaretTime }} 至 {{ row.applyEndDate }}</span>
            </template>
          </el-table-column>
          <el-table-column label="活动时间" prop="conferenceTime" width="200">
            <template v-slot="{ row }">
              <span
                >{{ row.meetingStaretTime }} 至 {{ row.meetingEndDate }}</span
              >
            </template>
          </el-table-column>
          <el-table-column label="创建人" prop="creator" align="center">
          </el-table-column>
          <el-table-column label="创建时间" prop="createDt"> </el-table-column>
        </el-table>
        <el-pagination
          @size-change="getData()"
          @current-change="getData()"
          :current-page.sync="params.pageBean.page"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="params.pageBean.pageSize"
          :total="params.pageBean.total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </div>
    </el-main>
  </el-container>
</template>
<script>
import SearchArea from "@/components/list/SearchArea";
import AddConference from "./addConference";
import { getAsspApiParams } from "@/helper";
import signUp from "@/api/signUp";
import Permission from "@/mixins/permission";

export default {
  mixins: [Permission],
  components: {
    SearchArea,
    AddConference
  },
  filters: {
    showStatusName(val) {
      const nameList = ["未开始", "报名中", "报名截止", "进行中", "已结束"];
      if (val !== "" || val !== null) {
        return nameList[val];
      }
      return "";
    },
    translateFlowName(val) {
      const nameList = {
        zdrycylc: "指定人员参与流程",
        yjjxszdbmlc: "衣柜经销商主动报名流程"
      };
      if (val) {
        return nameList[val];
      }
    }
  },
  data: function() {
    return {
      isDelete: false,
      loading: false,
      tableHeight: "",
      tableData: [],
      paramsConfig: [
        {
          formType: "input",
          placeholder: "请输入会议名称",
          key: "SUBJECT_",
          type: "base",
          canSearch: true
        },
        {
          name: "会议主题",
          formType: "input",
          placeholder: "请输入会议主题",
          key: "SUBJECT_",
          type: "advance"
        },
        {
          name: "关联参与流程",
          formType: "select",
          placeholder: "请选择",
          key: "FLOW_DEF_KEY_",
          type: "advance",
          options: []
        },
        {
          name: "会议参与方式",
          formType: "select",
          placeholder: "请选择",
          key: "PARTICIPATION_TYPE_",
          type: "advance",
          options: [
            {
              label: "指定人员参与",
              value: "ZDRYCY"
            },
            {
              label: "主动报名参与",
              value: "ZDCY"
            }
          ]
        },
        {
          name: "是否发布",
          formType: "select",
          placeholder: "请选择",
          key: "PUBLISH_",
          type: "advance",
          options: [
            {
              label: "是",
              value: 1
            },
            {
              label: "否",
              value: 0
            }
          ]
        },
        {
          name: "是否展示",
          formType: "select",
          placeholder: "请选择",
          key: "SHOW_",
          type: "advance",
          options: [
            {
              label: "是",
              value: 1
            },
            {
              label: "否",
              value: 0
            }
          ]
        },
        {
          name: "状态",
          formType: "select",
          placeholder: "请选择",
          key: "STATUS_",
          type: "advance",
          options: [
            {
              label: "未开始",
              value: 0
            },
            {
              label: "报名中",
              value: 1
            },
            {
              label: "报名截止",
              value: 2
            },
            {
              label: "进行中",
              value: 3
            },
            {
              label: "已结束",
              value: 4
            }
          ]
        }
      ],
      flowList: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
      }
    };
  },
  watch: {
    $route(to) {
      if (to.query) {
        this.getData();
      }
    }
  },
  methods: {
    search(param) {
      let querys = [];
      for (const key in param) {
        if (param[key] !== "") {
          querys.push(
            getAsspApiParams(key, param[key], "main", "EQUAL", "AND")
          );
        }
      }
      this.params.querys = querys;
      this.getData();
    },
    createConference() {
      this.$router.push("/addConference");
    },
    edit(id) {
      this.$router.push({ name: "新增会议", query: { id: id } });
    },
    checkPersons(row) {
      this.$router.push({
        path: "/conferreenManagement",
        query: { id: row.id }
      });
    },
    handleCommand(command) {
      const { type, id } = command;
      let params = {};
      if (type === "publish") {
        params = {
          id: id,
          publish: command.publish
        };
        this.changePublish(params);
      } else if (type === "deleted") {
        this.deleted(id);
      } else if (type === "show") {
        params = {
          id: id,
          show: command.show
        };
        this.changeShow(params);
      }
    },
    deleted(id) {
      this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        signUp.removeById({ id: id }).then(res => {
          this.$message(res.message);
          this.getData();
        });
      });
    },
    changePublish(params) {
      this.$store.dispatch("meetingManage/publishById", params).then(res => {
        if (res.status) {
          this.getData();
        }
      });
    },
    changeShow(params) {
      this.$store.dispatch("meetingManage/showById", params).then(res => {
        if (res.status) {
          this.getData();
        }
      });
    },
    getData() {
      this.loading = true;
      this.$store.dispatch("meetingManage/listJson", this.params).then(res => {
        if (res.status === 200) {
          this.loading = false;
          this.tableData = res.data.rows.filter(item => !item.deleted);
          this.params.pageBean = {
            page: res.data.page,
            pageSize: res.data.pageSize,
            total: res.data.total
          };
        }
      });
    },
    getflowId() {
      let querys = [
        getAsspApiParams("TYPE_KEY_", "bmlx", "main", "IN", "AND"),
        getAsspApiParams("TYPE_GROUP_KEY_", "FLOW_TYPE", "main", "IN", "AND")
      ];
      let data = {
        pageBean: this.pagination,
        querys
      };
      this.$store.dispatch("oftenFlow/getTypeFlow", data).then(res => {
        if (res.status === 200) {
          this.paramsConfig[2].options = res.data.rows.map(item => {
            return {
              label: item.name,
              value: item.defKey
            };
          });
        }
      });
    }
  },
  mounted() {
    this.getflowId();
    this.getData();
  }
};
</script>
<style lang="scss" scoped>
.conference-management {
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
  .title {
    border-left: 5px solid #f59a23;
    padding-left: 5px;
    .el-divider--horizontal {
      margin-bottom: 0;
    }
  }
  .pagination {
    padding: 10px;
    text-align: right;
  }
}
</style>

<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <el-row :gutter="2">
          <el-col :span="5" :md="5">
            点将类型
            <HtSelectDic
              style="display:inline-block;width: 70%"
              v-model="queryDjType"
              dickey="djlx"
              placeholder="全部"
            ></HtSelectDic>
          </el-col>
          <el-col :span="5" :md="4">
            状态
            <el-select
              placeholder="全部"
              v-model="queryStatus"
              size="small"
              clearable
              style="display: inline-block;width: 80%"
            >
              <el-option
                v-for="(item, index) in statusArray"
                :key="index"
                :label="item.text"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-col>
          <el-col :span="7" :md="9">
            点将时间
            <el-date-picker
              style="width: 80%"
              size="small"
              v-model="queryDate"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-col>
          <el-col :span="5" :md="4">
            <el-input
              size="small"
              clearable
              placeholder="请输入编号/主题/商场名称/参与人员"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-col>
          <el-col :span="2" :md="2">
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left:0"
              @click="search(true)"
              >搜索
            </el-button>
          </el-col>
        </el-row>
      </el-header>
      <el-main>
        <el-table
          :data="data"
          border
          :fit="true"
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          :max-height="maxHeight"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <af-table-column label="主题" prop="SUBJECT_">
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.SUBJECT_ }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column label="编号" prop="PROC_INST_ID_"></af-table-column>
          <el-table-column label="点将类型" width="150">
            <template v-slot="{ row }">
              <div class="cell">{{ djsList[row.DJS_TYPE_] }}</div>
            </template>
          </el-table-column>

          <el-table-column label="点将时间" width="200">
            <template v-slot="{ row }">
              {{
                (row.START_TIME_ || row.PREDICT_START_TIME_)
                  | dataFormat("YYYY-MM-DD")
              }}
              至
              {{
                (row.END_TIIME_ || row.PREDICT_END_TIIME_)
                  | dataFormat("YYYY-MM-DD")
              }}
            </template>
          </el-table-column>
          <el-table-column prop="ORG_NAME_" label="申请商场" width="180" />
          <af-table-column
            label="申请商场组织编码"
            prop="ORG_ID_"
          ></af-table-column>
          <el-table-column
            prop="CREATE_TIME_"
            width="180"
            label="申请时间"
            :show-overflow-tooltip="true"
            :sortable="true"
          >
            <template v-slot="{ row }">{{
              row.CREATE_TIME_ | dataFormat
            }}</template>
          </el-table-column>
          <el-table-column label="状态" width="140">
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.STATUS_) }}
              </div>
            </template>
          </el-table-column>
          <af-table-column prop="node_names_" label="当前节点" />
          <el-table-column
            prop="ASSIGNEE_NAME_"
            width="140"
            label="当前处理人"
          />
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pagination.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pagination.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";

export default {
  name: "djsInfoList",
  components: { HtSelectDic },
  data() {
    return {
      data: [],
      maxHeight: 400,
      queryDjType: "",
      queryStr: "",
      queryDate: "",
      queryStatus: "",
      djsList: [],
      loading: false,
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        {
          text: "结束",
          value: "end",
          type: "info"
        } /*{text: '草稿', value: 'draft', type: 'info'},*/,
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        // {
        //   text: "驳回到发起人",
        //   value: "backToStart",
        //   type: "danger"
        // },
        { text: "撤销", value: "cancel", type: "warning" },
        // { text: "撤回", value: "revoke", type: "warning" },
        // { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        }
        // { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0
      }
    };
  },
  created() {
    this.djsList = [];
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      res["djlx"].forEach(item => {
        this.djsList[item.key] = item.name;
      });
    });
    setTimeout(() => {
      if (window.innerHeight) {
        this.maxHeight = window.innerHeight;
      } else if (document.body && document.body.clientHeight) {
        this.maxHeight = document.body.clientHeight;
      }
      this.maxHeight = this.maxHeight - (window !== top ? 125 : 250);
    });
  },
  mounted() {
    this.search();
  },
  methods: {
    computedStatus(status) {
      return this.statusArray.reduce((prev, cur) => {
        if (typeof cur.value === "string" && cur.value === status) {
          prev = cur.text;
        } else if (
          typeof cur.value === "object" &&
          cur.value.includes(status)
        ) {
          prev = cur.text;
        }
        return prev;
      }, "");
    },
    handleRowClick(row) {
      this.$router.push("/inst/" + row.PROC_INST_ID_ + "/request");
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
    },
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 10, total: 0 };
      }
      let pageBean = { pageBean: this.pagination };
      this.loading = true;
      let querys = [];
      if (this.queryDjType) {
        querys.push({
          property: "DJS_TYPE_",
          value: this.queryDjType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryDate) {
        let dateStrArr = [
          {
            property: "ods_START_TIME_",
            value: this.queryDate[0].format("yyyy-MM-dd"),
            operation: "GREAT_EQUAL",
            group: "datetime",
            relation: "AND"
          },
          {
            property: "ods_END_TIIME_",
            value: this.queryDate[1].format("yyyy-MM-dd"),
            operation: "LESS_EQUAL",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }
      if (this.queryStatus) {
        querys.push({
          property: "tm.STATUS_",
          value: this.queryStatus,
          group: "main",
          operation: this.queryStatus.includes("back") ? "IN" : "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          property: "ID_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "SUBJECT_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "ORG_NAME_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          property: "ASSIGNEE_NAME_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      pageBean.querys = querys;
      req
        .post("${bpmRunTime}/runtime/instance/v1/getMyDjRecordList", pageBean)
        .then(response => {
          this.data = response.data.rows;
          this.pagination = {
            page: response.data.page,
            pageSize: response.data.pageSize,
            total: response.data.total
          };
        })
        .finally(() => (this.loading = false));
    }
  }
};
</script>

<style scoped></style>

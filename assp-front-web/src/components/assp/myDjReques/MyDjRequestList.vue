<template>
  <div>
    <el-container style="margin: 0 auto;">
      <el-header height="60px;">
        <el-row :gutter="2">
          <el-col :span="5" :md="5">
            点将类型:
            <HtSelectDic
              style="display:inline-block;width: 70%"
              v-model="queryDjType"
              dickey="djlx"
              placeholder="全部"
            ></HtSelectDic>
          </el-col>
          <el-col :span="5" :md="4">
            状态:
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
            申请时间:
            <el-date-picker
              size="small"
              style="width: 80%"
              v-model="queryDate"
              value-format="yyyy-MM-dd"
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
              placeholder="请输入编号/主题/参与人员关键词"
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
          <af-table-column
            prop="ID_"
            label="编号"
            :show-overflow-tooltip="true"
            :sortable="true"
          />
          <el-table-column label="点将类型" width="160">
            <template v-slot="{ row }">
              <div
                v-show="row.DJS_TYPE_ == s.key"
                v-for="s in djsTypeArray"
                :key="s.key"
              >
                {{ s.name }}
              </div>
            </template>
          </el-table-column>
          <af-table-column prop="DJS_NAME_" label="点将师" />
          <af-table-column label="实际点将时间">
            <template v-slot="{ row }">
              <!-- 实际点将时间 -->
              <div class="cell" v-if="row.START_TIME_">
                {{ row.START_TIME_ | dataFormat("YYYY-MM-DD") }}至{{
                  row.END_TIIME_ | dataFormat("YYYY-MM-DD")
                }}
              </div>
            </template>
          </af-table-column>
          <af-table-column
            prop="CREATE_TIME_"
            label="申请时间"
            :show-overflow-tooltip="true"
            :sortable="true"
          >
            <template v-slot="{ row }">{{
              row.CREATE_TIME_ | dataFormat
            }}</template>
          </af-table-column>
          <el-table-column label="状态" width="100">
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.STATUS_) }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="当前处理人" width="100">
            <template v-slot="{ row }">
              <span v-if="row.QUALFIED_NAMES_">
                {{ row.QUALFIED_NAMES_ }}
              </span>
              <span v-else>
                {{ row.ASSIGNEE_NAME_ }}
              </span>
            </template>
          </el-table-column>
          <af-table-column label="操作" width="350">
            <template v-slot="{ row }">
              <el-button
                type="success"
                size="small"
                plain
                v-if="
                  row.evaluation_status == '1' &&
                    (row.QUALFIED_NAMES_ + ',' + row.ASSIGNEE_NAME_).indexOf(
                      row.CREATOR_
                    ) != -1
                "
                @click="handleRowClick(row)"
              >
                去评价
              </el-button>
              <el-button
                type="success"
                size="small"
                plain
                v-else-if="row.STATUS_ == 'draft'"
                @click="handleRowClick(row)"
                >发起申请
              </el-button>
              <el-button
                type="success"
                size="small"
                plain
                v-else-if="(row.node_names_ + '').indexOf('填写点将申请') != -1"
                @click="handleRowClick(row)"
                >修改申请
              </el-button>
              <el-button
                type="success"
                size="small"
                plain
                v-else
                @click="viewInstances(row)"
                >查看
              </el-button>
              <el-button
                type="danger"
                size="small"
                plain
                v-if="row.HIDE === 0"
                @click="toChexiao(row)"
              >
                撤销
              </el-button>
              <!-- 结束并且在结束的180天内可以追评 -->
              <el-button
                type="primary"
                size="small"
                plain
                v-if="row.evaluationAppend"
                @click="onAppendComment(row)"
              >
                追加评价
              </el-button>
              <el-button type="danger" size="small" plain @click="onComplain">
                反馈投诉
              </el-button>
              <el-button
                type="danger"
                size="small"
                plain
                v-if="row.STATUS_ == 'draft'"
                @click="deleteDraft(row.ID_)"
                >删除
              </el-button>
            </template>
          </af-table-column>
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
    <append-comment
      ref="appendComment"
      :row="currentRow"
      @onSuccess="search"
    ></append-comment>
    <DjRequestRevoke ref="DjRequestRevoke" @onRefresh="search" />
  </div>
</template>

<script>
import req from "@/request.js";

import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import AppendComment from "./components/AppendComment.vue";
import { getCookie } from "@/helper/cookieExpand";
import { mapState } from "vuex";
import DjRequestRevoke from "./components/DjRequestRevoke.vue";

export default {
  name: "djsInfoList",
  components: { HtSelectDic, AppendComment, DjRequestRevoke },
  data() {
    return {
      maxHeight: 400,
      data: [],
      djsList: [],
      queryDjType: "",
      queryStr: "",
      queryDate: "",
      queryStatus: "",
      currentRow: {}, // 当前追加评论数据
      djsTypeArray: [],
      loading: false,
      statusArray: [
        { text: "草稿", value: "draft", type: "info" },
        { text: "运行中", value: "running", type: "success" },
        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        // {
        //   text: "驳回到发起人",
        //   value: "backToStart",
        //   type: "danger"
        // },
        // { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤销", value: "cancel", type: "warning" },
        // { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        {
          text: "终止",
          value: "manualend",
          type: "info"
        },
        {
          text: "结束",
          value: "end",
          type: "info"
        }
        // { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      }
    };
  },
  computed: mapState({
    currentUser: state => state.login.currentUser
  }),
  created() {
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
    this.djsList = [];
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.djsTypeArray = res["djlx"];
    });
    this.search();
  },
  methods: {
    toChexiao(row) {
      this.$refs.DjRequestRevoke.openPage(row);
    },
    transToDjs(item) {
      let data = {
        copyToType: "0",
        messageType: "inner,WeChatWork",
        opinion: "请后面的同事审批",
        userId: item.DJS_ID_,
        instanceId: item.ID_,
        taskId: item.bpmTaskId,
        files: "",
        selectNodeId: ""
      };
      req.post("${bpmRunTime}/runtime/instance/v1/transToMore", data);
    },
    changeEvaluationStatus(item) {
      req.post(
        "${bpmRunTime}/runtime/instance/v1/updateMainField?defCode=djsqjb&field=evaluation_status&value=0&instId=" +
          item.ID_
      );
    },
    // 结束并且在结束的180天内可以追评
    handleStatus(row) {
      const time = this.$Formulas.DATEDELTA(row.END_TIME_, 180);
      return (
        row.STATUS_ === "end" &&
        new Date().getTime() <= new Date(time).getTime()
      );
    },
    // 追加评论
    onAppendComment(row) {
      this.currentRow = row;
      this.$nextTick(() => {
        this.$refs.appendComment.onShow(true);
      });
    },
    // 反馈投诉
    onComplain() {
      const token = getCookie("Oauth2-AccessToken");
      const url = `${window.context.mtdsApp}/feedback/#/pages/feedback/feedbackApply?categoryType=feedback_complaint&token=${token}&channelType=assp__channel&applicationType=business`;
      window.open(url);
    },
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
      const h = this.$createElement;
      switch (row.STATUS_) {
        case "draft":
          this.$store.dispatch("dj/djCheck").then(res => {
            if (res.code === "212008") {
              this.$msgbox({
                title: "",
                message: h("div", null, [
                  h(
                    "h3",
                    { style: "text-indent:32px;" },
                    "本商场有未评价的点将单，需评价才能发起点将。如当前账号有未评价的点将单，请您点击下方去评价按钮，去评价！"
                  ),
                  h(
                    "p",
                    { style: "color: gray;text-indent:30px;" },
                    " 注：如本商场其他账号有未评价的点将单，请联系商场系统管理员admin，给admin权限，能查看该商场下全部未评价点将单！"
                  )
                ]),
                showCancelButton: true,
                confirmButtonText: "去评价",
                cancelButtonText: "取消",
                beforeClose: (action, instance, done) => {
                  if (action === "confirm") {
                    this.$router.push({ name: "v-todo" }); // 待办页面
                    done();
                  } else {
                    done();
                  }
                }
              });
            } else {
              this.$router.push("/start/" + row.PROC_DEF_ID_ + "/" + row.ID_);
            }
          });
          break;
        default:
          if (row.bpmTaskId) {
            if (row.bpmTaskId.includes(",") && row.taskId) {
              this.$router.push("/task/" + row.taskId + "/0");
            } else {
              this.$router.push("/task/" + row.bpmTaskId + "/0");
            }
          }
          break;
      }
    },
    viewInstances(row) {
      this.$router.push("/inst/" + row.ID_ + "/request");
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
    search(resetPage) {
      if (resetPage) {
        this.pagination = { page: 1, pageSize: 20, total: 0 };
      }
      this.loading = true;
      let pageBean = { pageBean: this.pagination };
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
      // 点将时间改为申请时间
      if (this.queryDate) {
        let dateStrArr = [
          {
            property: "CREATE_TIME_",
            value: this.queryDate,
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }

      if (this.queryStatus) {
        querys.push({
          property: "STATUS_",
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
          property: "ASSIGNEE_NAME_",
          value: this.queryStr,
          group: "queryStr",
          operation: "LIKE",
          relation: "OR"
        });
      }
      pageBean.querys = querys;
      req
        .post(
          "${bpmRunTime}/runtime/instance/v1/getMyDjRequestList?flowCode=djjbsq",
          pageBean
        )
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

<template>
  <el-container>
    <el-header height="80px;">
      <el-form
        class="search-panel"
        :inline="true"
        label-position="right"
        size="small"
      >
        <el-form-item label="所属事业部">
          <ht-select
            v-model="businessOnlineId"
            :permission="!isSuperAdmin && marketClassify.length < 2 ? 'r' : 'w'"
            :options="marketClassify"
            @change="clickClassify"
            :props="{ key: 'businessLineId', value: 'businessLine' }"
            placeholder="请选择事业部"
            :filterable="true"
            :clearable="isSuperAdmin || isDjDataAdmin"
          />
        </el-form-item>
        <el-form-item label="点将类型">
          <ht-select
            v-model="pointWillType"
            style="width: 150px"
            :permission="
              isDepartmentAdmin &&
              marketClassify.length < 2 &&
              djsTypeSelect.length < 2
                ? 'r'
                : 'w'
            "
            :options="djsTypeSelect"
            :props="{ key: 'djType', value: 'djTypeName' }"
            :filterable="true"
            placeholder="全部"
            :clearable="!isDepartmentAdmin"
          />
        </el-form-item>
        <el-form-item label="申请时间">
          <el-date-picker
            v-model="djDateStr"
            type="daterange"
            value-format="yyyy-MM-dd"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-input
            size="small"
            style="width: 380px"
            clearable
            :placeholder="searchPlaceholder"
            prefix-icon="el-icon-search"
            v-model="queryStr"
          ></el-input>
          <el-button
            style="margin-left: 20px"
            size="small"
            type="primary"
            @click="search(true)"
            >搜索
          </el-button>
          <el-button
            v-if="hasDeleBtn && hasPermission('instanceManagerDelete')"
            style="margin-left: 20px"
            size="small"
            type="danger"
            @click="deleteFlow()"
            >删除
          </el-button>
        </el-form-item>
      </el-form>
    </el-header>
    <el-main>
      <el-table
        :data="rows"
        stripe
        v-el-height-adaptive-table="{ bottomOffset: 100 }"
        height="400"
        border
        style="width: 100%"
        v-loading.fullscreen.lock="fullscreenLoading"
        @selection-change="handleChecked"
      >
        <el-table-column
          type="selection"
          sortable
          width="50"
          v-if="hasDeleBtn"
        ></el-table-column>
        <el-table-column
          type="index"
          sortable
          width="50"
          label="序号"
          fixed
        ></el-table-column>
        <af-table-column
          prop="bpm_pro_inst_subject_"
          label="主题"
          align="center"
          width="300px"
          fixed
        >
          <template slot-scope="scope">
            <el-link @click="handleRowClick(scope.row)" type="primary"
              >{{ scope.row.bpm_pro_inst_subject_ }}
            </el-link>
          </template>
        </af-table-column>
        <af-table-column
          prop="bpm_pro_inst_id_"
          label="流程编号"
          align="center"
        ></af-table-column>
        <af-table-column
          prop="bpm_pro_inst_status_"
          label="状态"
          align="center"
          width="120"
        >
          <template v-slot="{ row }">
            <el-tag
              v-show="row.bpm_pro_inst_status_ == s.value"
              :type="s.type"
              v-for="s in statusArray"
              :key="s.value"
              >{{ s.text }}</el-tag
            >
          </template>
        </af-table-column>
        <af-table-column
          prop="bpm_pro_inst_is_dele_"
          label="是否删除"
          align="center"
          width="90"
          v-if="hasDeleBtn"
        >
          <template v-slot="{ row }">
            <el-tag type="danger" v-if="row.bpm_pro_inst_is_dele_ == 1"
              >已删除</el-tag
            >
            <el-tag type="success" v-else>未删除</el-tag>
          </template>
        </af-table-column>
        <af-table-column
          prop="bpm_pro_inst_is_forbidden_"
          label="是否挂起"
          align="center"
          width="90"
          v-if="hasDeleBtn"
        >
          <template v-slot="{ row }">
            <el-tag type="danger" v-if="row.bpm_pro_inst_is_forbidden_ == 1"
              >已挂起</el-tag
            >
            <el-tag type="success" v-else>正常</el-tag>
          </template>
        </af-table-column>
        <af-table-column
          prop="DJS_TYPE_NAME_"
          label="点将类型"
          width="160"
          align="center"
        >
        </af-table-column>
        <af-table-column
          prop="DJS_NAME_"
          label="点将师"
          align="center"
        ></af-table-column>
        <af-table-column prop="ORG_NAME_" label="商场名称">
          <template v-slot="{ row }">
            <span>{{ row.DJS_TYPE_ === "JTNBDJ" ? "" : row.ORG_NAME_ }}</span>
          </template>
        </af-table-column>
        <af-table-column prop="ORG_ID_" label="商场组织编码" align="center">
          <template v-slot="{ row }">
            <span>{{ row.DJS_TYPE_ === "JTNBDJ" ? "" : row.ORG_ID_ }}</span>
          </template>
        </af-table-column>
        <af-table-column
          prop="BUSINESS_ONLINE_"
          label="所属事业部"
          align="center"
        ></af-table-column>
        <af-table-column
          prop="ORG_BELONG_CLASSIFY_NAME_"
          label="所属线别"
          align="center"
        ></af-table-column>
        <af-table-column
          prop="DJ_APPLICANT_"
          label="申请人名称"
          align="center"
        ></af-table-column>
        <af-table-column
          prop="bpm_pro_inst_create_time_"
          label="申请时间"
          align="center"
        >
          <template v-slot="{ row }">
            <span>{{
              row.bpm_pro_inst_create_time_ | dataFormat("YYYY-MM-DD HH:mm:ss")
            }}</span>
          </template>
        </af-table-column>
        <af-table-column
          prop="bpm_task_name_"
          label="当前节点"
          align="center"
        ></af-table-column>
        <af-table-column
          prop="bpm_check_opinion_qualfied_names_"
          label="当前处理人"
          width="160"
          align="center"
        ></af-table-column>
        <af-table-column
          label="操作"
          fixed="right"
          width="200px"
          align="center"
        >
          <template v-slot="{ row }">
            <slot :row="row"></slot>
          </template>
        </af-table-column>
      </el-table>
    </el-main>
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
    <UCLineTypeDialog
      ref="UCLineTypeDialog"
      @onConfirm="lineTypeConfirm"
      @loadComplete="loadComplete"
    ></UCLineTypeDialog>
  </el-container>
</template>

<script>
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import UCLineTypeDialog from "@/components/dialog/UCLineTypeDialog.vue";
import Permission from "@/mixins/permission.js";
import req from "@/request.js";
import moment from "moment"; //日期格式化插件
export default {
  mixins: [Permission],
  components: {
    HtSelectDic,
    UCLineTypeDialog
  },
  props: {
    hasDeleBtn: {
      type: Boolean,
      default: false
    },
    searchParams: {
      type: Array,
      default: () => {
        return [];
      }
    },
    searchPlaceholder: {
      type: String,
      default: ""
    },
    defaultQuery: {
      type: Array,
      default: () => {
        return [];
      }
    },
    searchUrl: {
      type: String,
      default: "${portal}/assp/djApplyBase/v1/djInstQuery"
    }
  },
  data() {
    var startDate = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ),
      moment(new Date().getTime()).format("YYYY-MM-DD")
    ];
    return {
      curPath: this.$route.path,
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      userId: this.$currentUser.currentUser().userId,
      queryStr: "",
      djDateStr: startDate,
      businessOnlineId: null,
      pointWillType: null,
      fullscreenLoading: true,
      checkBoxData: [],
      rows: [],
      djsTypeArray: {},
      djsTypeSelect: [],
      marketClassify: [], // 用户名下有权限的营销线,包括职能部门营销线标识
      rootMarketClassify: [], // UC 所有营销线
      statusArray: [
        { text: "运行中", value: "running", type: "success" },
        { text: "结束", value: "end", type: "info" },
        { text: "草稿", value: "draft", type: "info" },
        { text: "驳回", value: "back", type: "danger" },
        { text: "驳回到发起人", value: "backToStart", type: "danger" },
        { text: "撤销", value: "cancel", type: "warning" },
        { text: "撤回", value: "revoke", type: "warning" },
        { text: "撤回到发起人", value: "revokeToStart", type: "warning" },
        { text: "终止", value: "manualend", type: "info" },
        { text: "管理员结束", value: "adminmanualend", type: "info" }
      ],
      pagination: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      allorgBelongClassifyList: [],
      classifyIds: [],
      divisionList: [] //职能事业部
    };
  },
  computed: {
    flowType({ pointWillType, djsTypeSelect }) {
      let item = djsTypeSelect.find(item => {
        return item.djType == pointWillType;
      });
      return item ? item.flowType : "";
    }
  },
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == this.curPath) this.search();
    }
  },
  methods: {
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (this.isSuperAdmin) {
        return true;
      } else if (this.isDepartmentAdmin) {
        if (this.pointWillType) {
          return true;
        } else {
          this.$message.warning("未选择点将类型!");
          return false;
        }
      } else if (this.isDjDataAdmin) {
        return true;
      }
      this.$message.warning("您没有此菜单的数据权限！");
      return false;
    },
    clickClassify(businessLineId) {
      for (let i = 0; i < this.marketClassify.length; i++) {
        if (businessLineId == this.marketClassify[i]["businessLineId"]) {
          this.djsTypeSelect = this.marketClassify[i]["djTypeList"] || [];
          if (this.isDepartmentAdmin) {
            if (this.djsTypeSelect[0]) {
              this.pointWillType = this.djsTypeSelect[0].djType;
              return;
            }
          }
          this.pointWillType = "";
          return;
        }
      }
      this.pointWillType = "";
      this.djsTypeSelect = [];
    },
    lineTypeConfirm(data) {
      this.classifyIds = data.map(item => {
        return item.id;
      });
    },
    loadComplete(orgBelongClassifyList) {
      this.allorgBelongClassifyList = orgBelongClassifyList.map(item => {
        return item.id;
      });
      this.isSuperAdmin =
        this.$currentUser.isAsspAdmin() ||
        this.$currentUser.isAsspGroupAdmin() ||
        this.$currentUser.isAsspSysAdmin();
      if (!this.isSuperAdmin)
        this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
      if (!this.isSuperAdmin && !this.isDepartmentAdmin)
        this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
      if (
        !this.isSuperAdmin &&
        !this.isClassifyManager &&
        !this.isDepartmentAdmin
      )
        this.isDjDataAdmin = this.$currentUser.isDjGroupAdmin();
      this.$store
        .dispatch("ucenterDic/myClassifyAndDjType", [
          1,
          this.$route.name == "syxdjQuery"
        ])
        .then(resp => {
          this.marketClassify = resp;
          this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
            this.djsTypeArray = resp;
            if (this.isSuperAdmin || this.isDjDataAdmin) {
              this.search(true);
            } else if (this.isClassifyManager || this.isDepartmentAdmin) {
              if (this.marketClassify[0]) {
                this.businessOnlineId = this.marketClassify[0].businessLineId;
                this.djsTypeSelect = this.marketClassify[0].djTypeList;
              }
              if (this.isDepartmentAdmin) {
                if (this.djsTypeSelect[0]) {
                  this.pointWillType = this.djsTypeSelect[0].djType;
                }
                this.$store
                  .dispatch("ucenterDic/loadMarketClassify")
                  .then(resp => {
                    resp.forEach(cur => {
                      if (cur.type === "business_division") {
                        this.divisionList.push(cur.belongMarketClassify);
                      }
                    });
                    this.search(true);
                  });
                return;
              }
              this.search(true);
            } else {
              this.fullscreenLoading = false;
              this.$message.warning("您没有此菜单的数据权限！");
            }
          });
        });
    },
    handleRowClick(row) {
      if (this.hasDeleBtn) {
        this.$router.push("/inst/" + row.bpm_pro_inst_id_ + "/formModify");
      } else {
        this.$router.push("/inst/" + row.bpm_pro_inst_id_ + "/request");
      }
    },
    handleChecked(value) {
      this.checkBoxData = value;
    },
    getQuerys() {
      let querys = [];
      if (this.queryStr) {
        this.searchParams.forEach(item => {
          querys.push({
            property: item.property,
            value: this.queryStr,
            operation: item.operation,
            group: "queryStr",
            relation: "OR"
          });
        });
      }
      if (this.businessOnlineId) {
        querys.push({
          property: "BUSINESS_ONLINE_ID_",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.pointWillType) {
        querys.push({
          property: "DJS_TYPE_",
          value: this.pointWillType,
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.djDateStr && this.djDateStr.length == 2) {
        querys.push({
          property: "bpm_pro_inst.CREATE_TIME_",
          value: [
            this.djDateStr[0] + " 00:00:00",
            this.djDateStr[1] + " 23:59:59"
          ],
          operation: "BETWEEN",
          group: "mian",
          relation: "AND"
        });
      }
      //去掉管理线别的条件 职能营销部门管理员不限制部门
      if (
        this.isDepartmentAdmin &&
        !this.divisionList.includes(this.businessOnlineId) &&
        this.flowType != "oppein"
      ) {
        if (this.classifyIds.length > 0) {
          querys.push({
            property: "org_belong_classify_id_",
            value: this.classifyIds,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        } else if (this.allorgBelongClassifyList.length) {
          querys.push({
            property: "org_belong_classify_id_",
            value: this.allorgBelongClassifyList,
            group: "main",
            operation: "IN",
            relation: "AND"
          });
        }
      }
      if (this.defaultQuery.length) {
        querys = querys.concat(this.defaultQuery);
      }
      return querys;
    },
    // 查询
    search(resetPage) {
      if (!this.hasPower()) {
        this.fullscreenLoading = false;
        return;
      }
      if (resetPage) this.pagination.page = 1;
      this.fullscreenLoading = true;
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      this.$http
        .post(this.searchUrl, queryFilter)
        .then(res => {
          this.rows = this.formatTableData(res.data.rows || []);
          this.pagination.page = res.data.page;
          this.pagination.pageSize = res.data.pageSize;
          this.pagination.total = res.data.total;
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    formatTableData(tableData) {
      if (!tableData.length) return [];
      let userId = this.userId;
      tableData.forEach(item => {
        if (item.QUALFIEDS_) {
          try {
            item.QUALFIEDS_ = item.QUALFIEDS_.replace(/id/g, '"id"');
            item.QUALFIEDS_ = item.QUALFIEDS_.replace(/type/g, '"type"');
            item.QUALFIEDS_ = item.QUALFIEDS_.replace(/name/g, '"name"');
            let QUALFIEDS_ = JSON.parse(item.QUALFIEDS_);
            QUALFIEDS_.find(qual => {
              if (qual.id == userId) {
                item.isCurrentQualified = true;
                return true;
              }
            });
          } catch (error) {
            console.error("解析JSON字符串时出错:", error);
            return;
          }
        }
      });
      return tableData;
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
    deleteFlow() {
      if (!this.checkBoxData || !this.checkBoxData.length) {
        this.$message.warning("请先选择点将流程");
        return;
      }
      var that = this;
      this.$confirm("确定删除选中的流程单?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        that.hendleDelete();
      });
    },
    hendleDelete() {
      const loading = this.$loading({
        lock: true,
        text: "流程单删除中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const ids = this.checkBoxData.map(item => {
        return item.bpm_pro_inst_id_;
      });
      req
        .remove("${bpmRunTime}/runtime/instance/v1/remove", {
          ids: ids.join(",")
        })
        .then(result => {
          const res = result.data;
          if (res.state) {
            this.$message.success(res.message);
            this.search();
          } else {
            this.$message.warning(res.message);
          }
        })
        .finally(() => {
          loading.close();
        });
    }
  }
};
</script>

<style lang="stylus" scoped>
.search-panel .el-form-item--mini.el-form-item, .search-panel .el-form-item--small.el-form-item {
  margin-bottom: 10px;
}
</style>

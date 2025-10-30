<template>
  <el-container>
    <el-container style="border-left: 1px solid #e7eaec">
      <el-main>
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="所属事业部">
            <ht-select
              v-model="businessOnlineId"
              :permission="
                !isSuperAdmin && marketClassify.length < 2 ? 'r' : 'w'
              "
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
          <el-form-item
            v-if="businessOnlineId === 'OP-ZZAO'"
            label="商场所在事业部"
          >
            <ht-select
              v-model="k3_belong_id"
              :options="rootMarketClassify"
              :props="{ key: 'value', value: 'label' }"
              :filterable="true"
              placeholder="全部"
              clearable
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select
              style="width: 100px"
              placeholder="全部"
              v-model="querys[2].value"
              clearable
            >
              <el-option
                v-for="(item, index) in statusArray"
                :key="index"
                :label="item.text"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="实际点将时间">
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
          <el-form-item label="申请时间">
            <el-date-picker
              size="small"
              style="width: 80%"
              v-model="startDate"
              value-format="yyyy-MM-dd"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item label="结束时间">
            <el-date-picker
              v-model="endDate"
              type="daterange"
              value-format="yyyy-MM-dd"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item label="评价方式">
            <el-select
              style="width: 150px"
              placeholder="全部"
              v-model="querys[3].value"
              clearable
            >
              <el-option
                v-for="(item, index) in evaluationMode"
                :key="index"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              style="width: 380px"
              clearable
              placeholder="请输入编号/主题名称/商场名称/参与人员/附件等流程关键词"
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
              v-if="hasPermission(`${$route.name}Export`)"
              style="margin-left: 20px"
              icon="el-icon-right"
              size="small"
              type="primary"
              @click="exportExcel"
              >导出
            </el-button>
          </el-form-item>
        </el-form>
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
          ></el-table-column>
          <el-table-column
            type="index"
            sortable
            width="50"
            label="序号"
          ></el-table-column>
          <af-table-column prop="bpmProInstSubject" label="主题" align="center">
            <template slot-scope="scope">
              <el-link @click="handleRowClick(scope.row)" type="primary"
                >{{ scope.row.bpmProInstSubject }}
              </el-link>
            </template>
          </af-table-column>
          <af-table-column
            v-if="isYG0ZSSJDJ"
            prop="number"
            label="编号"
            width="120"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="bpmProInstId"
            label="流程编号"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="djsType"
            label="点将类型"
            width="160"
            align="center"
          >
            <template v-slot="{ row }">
              {{ djsTypeArray[row.djsType] }}
            </template>
          </af-table-column>
          <af-table-column
            prop="djsName"
            label="点将师"
            align="center"
          ></af-table-column>
          <af-table-column label="点将时间" align="center" width="220px">
            <template v-slot="{ row }">
              <!-- 实际点将时间 -->
              <div class="cell" v-if="row.startTime">
                {{ row.startTime | dataFormat("YYYY-MM-DD")
                }}{{ row.startTime ? "至" : ""
                }}{{ row.endTiime | dataFormat("YYYY-MM-DD") }}
              </div>
              <!-- 预计点将时间 -->
              <div class="cell" v-else-if="row.predictStartTime">
                {{ row.predictStartTime | dataFormat("YYYY-MM-DD") }}至{{
                  row.predictEndTiime | dataFormat("YYYY-MM-DD")
                }}
              </div>
            </template>
          </af-table-column>
          <af-table-column prop="orgName" label="商场名称">
            <template v-slot="{ row }">
              <span>{{ row.djsType === "JTNBDJ" ? "" : row.orgName }}</span>
            </template>
          </af-table-column>
          <af-table-column prop="orgId" label="商场组织编码" align="center">
            <template v-slot="{ row }">
              <span>{{ row.djsType === "JTNBDJ" ? "" : row.orgId }}</span>
            </template>
          </af-table-column>
          <af-table-column
            prop="businessOnline"
            label="所属事业部"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="orgBelongClassifyName"
            label="所属线别"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="djApplicant"
            label="申请人名称"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="djApplicantNo"
            label="申请人账号"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="bpmProInstCreateTime"
            label="申请时间"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="bpmProInstStatus"
            label="状态"
            align="center"
            width="160"
          >
            <template v-slot="{ row }">
              <div>
                {{ computedStatus(row.bpmProInstStatus) }}
              </div>
            </template>
          </af-table-column>
          <af-table-column
            prop="bpmTaskName"
            label="当前节点"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="bpmCheckOpinionQualfiedNames"
            label="当前处理人"
            width="160"
            align="center"
          ></af-table-column>
          <af-table-column
            prop="evaluationMode"
            label="评价方式"
            align="center"
            width="160"
          >
            <template v-slot="{ row }">
              <div>
                {{ evaluationModeMap[row.evaluationMode] }}
              </div>
            </template>
          </af-table-column>
          <af-table-column
            label="操作"
            fixed="right"
            width="120px"
            align="center"
          >
            <template v-slot="{ row }">
              <el-button
                v-if="row.isCurrentQualified"
                type="success"
                @click="handleTask(row)"
                size="small"
                icon="el-icon-thumb"
                plain
                >处理
              </el-button>
            </template>
          </af-table-column>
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
import moment from "moment"; //日期格式化插件
import { export_json_to_excel } from "@/excel/Export2Excel.js";
import Permission from "@/mixins/permission.js";
export default {
  name: "myDjTask",
  mixins: [Permission],
  components: {
    HtSelectDic,
    UCLineTypeDialog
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
      exportList: [],
      activeName: "pending",
      queryStr: "",
      djDateStr: "",
      startDate: startDate,
      endDate: "",
      businessOnlineId: null,
      k3_belong_id: null,
      businessOnlineIdPermission: "w",
      pointWillTypePermission: "w",
      pointWillType: null,
      querys: [
        {
          property: "DJS_TYPE_",
          value: "",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "org_belong_classify_id_",
          value: "",
          operation: "LIKE",
          relation: "AND"
        },
        {
          property: "bpm_pro_inst.STATUS_",
          value: "",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "evaluation_mode",
          value: "",
          operation: "EQUAL",
          relation: "AND"
        }
      ],
      fullscreenLoading: true,
      checkBoxData: [],
      rows: [],
      djsTypeArray: {},
      djsTypeSelect: [],
      marketClassify: [], // 用户名下有权限的营销线,包括职能部门营销线标识
      rootMarketClassify: [], // UC 所有营销线
      brandCategory: [
        {
          brand: "brand_oppein",
          category: "category_chugui",
          label: "欧派-厨房"
        },
        {
          brand: "brand_oppein",
          category: "category_yigui",
          label: "欧派-衣柜"
        }
      ],
      statusArray: [
        { text: "运行中", value: "running", type: "success" },

        { text: "驳回", value: ["back", "backToStart"], type: "danger" },
        // {
        //   text: "驳回到发起人",
        //   value: "backToStart",
        //   type: "danger"
        // },
        // { text: "撤销", value: "revoke", type: "warning" },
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
      },
      evaluationMode: [
        { label: "系统评价", value: "2" },
        { label: "经销商评价", value: "1" }
      ],
      evaluationModeMap: {
        "1": "经销商评价",
        "2": "系统评价"
      },
      allorgBelongClassifyList: [],
      classifyIds: [],
      divisionList: [] //职能事业部
    };
  },
  computed: {
    isYG0ZSSJDJ() {
      // 集成家居-展示设计点将
      return (
        this.businessOnlineId === "OP-YG0" && this.pointWillType === "ZSSJDJ"
      );
    },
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
  mounted() {},
  created() {},
  beforeRouteEnter(to, from, next) {
    next(vm => {});
  },
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变，但是该组件被复用时调用
    // 举例来说，对于一个带有动态参数的路径 /foo/:id，在 /foo/1 和 /foo/2 之间跳转的时候，
    // 由于会渲染同样的 Foo 组件，因此组件实例会被复用。而这个钩子就会在这个情况下被调用。
    // 可以访问组件实例 `this`
    next();
  },
  methods: {
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (this.isSuperAdmin) {
        return true;
      } else if (this.isClassifyManager) {
        if (this.businessOnlineId) {
          return true;
        } else {
          this.$message.warning("未选择所属事业部!");
          return false;
        }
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
      return false;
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
      if (!this.isSuperAdmin) {
        if (this.$route.name == "syxdjQuery") {
          this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
        } else if (this.$route.name == "bmdjQuery") {
          this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
        }
      }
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
            }
          });
        });
    },
    handleRowClick(row) {
      this.$router.push("/inst/" + row.bpmProInstId + "/request");
    },
    handleTask(row) {
      if (row.isCurrentQualified)
        this.$router.push("/task/" + row.bpmTaskId + "/0");
    },
    handleChecked(value) {
      this.checkBoxData = value;
    },
    getQueryConfig(orgPath) {
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            "${portal}/assp/djQueryConfigure/v1/getMyConfigure?orgPath=" +
              orgPath
          )
          .then(res => {
            resolve(res.data);
          });
      });
    },
    //Loading 加载中
    openFullScreen() {
      this.fullscreenLoading = true;
    },
    getQuerys() {
      let querys = [];
      this.querys.forEach(item => {
        item.operation =
          item.value.includes("back") && item.value ? "IN" : item.operation;
        if (item.value) {
          querys.push(item);
        }
      });
      if (this.queryStr) {
        let queryStrArr = [
          {
            property: "bpm_pro_inst.ID_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "bpm_pro_inst.SUBJECT_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "org_name_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "op_dj_apply_base.org_id_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "bpm_check_opinion.qualfied_names_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "ATTACHMENT_INFO_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          },
          {
            property: "DJS_NAME_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          }
        ];
        if (this.isYG0ZSSJDJ) {
          queryStrArr.push({
            property: "number_",
            value: this.queryStr,
            operation: "LIKE",
            group: "queryStr",
            relation: "OR"
          });
        }
        querys = querys.concat(queryStrArr);
      }

      if (this.businessOnlineId) {
        querys.push({
          property: "business_online_id_",
          value: this.businessOnlineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessOnlineId === "OP-ZZAO" && this.k3_belong_id) {
        querys.push({
          property: "k3_belong_id",
          value: this.k3_belong_id,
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
      if (this.djDateStr) {
        let dateStrArr = [
          {
            property: "op_dj_apply_base.START_TIME_",
            value: this.djDateStr[0],
            operation: "GREAT_EQUAL",
            group: "datetime",
            relation: "AND"
          },
          {
            property: "op_dj_apply_base.END_TIIME_",
            value: this.djDateStr[1],
            operation: "LESS_EQUAL",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }
      // 申请时间
      if (this.startDate) {
        let startDate = this.startDate;
        if (startDate.length == 2) {
          if (startDate[0].length == 10)
            startDate[0] = startDate[0] + " 00:00:00";
          if (startDate[1].length == 10)
            startDate[1] = startDate[1] + " 23:59:59";
        }
        let dateStrArr = [
          {
            property: "bpm_pro_inst.CREATE_TIME_",
            value: startDate,
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }
      // 结束时间
      if (this.endDate) {
        let endDate_ = this.endDate;
        if (endDate_.length == 2) {
          if (endDate_[0].length == 10) endDate_[0] = endDate_[0] + " 00:00:00";
          if (endDate_[1].length == 10) endDate_[1] = endDate_[1] + " 23:59:59";
        }
        let dateStrArr = [
          {
            property: "bpm_pro_inst.END_TIME_",
            value: endDate_,
            operation: "BETWEEN",
            group: "datetime",
            relation: "AND"
          }
        ];
        querys = querys.concat(dateStrArr);
      }
      //去掉管理线别的条件 职能营销部门管理员不限制部门
      if (
        this.isDepartmentAdmin &&
        !this.divisionList.includes(this.businessOnlineId) &&
        this.$route.name != "syxdjQuery" &&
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

      return querys;
    },
    // 查询
    search(resetPage) {
      if (!this.hasPower()) {
        this.fullscreenLoading = false;
        return;
      }
      if (resetPage) {
        this.pagination.page = 1;
      }
      this.openFullScreen();
      let queryFilter = { pageBean: this.pagination, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/djApplyBase/v1/djQuery", queryFilter)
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
        if (item.bpmCheckOpinionQualfieds) {
          try {
            item.bpmCheckOpinionQualfieds = item.bpmCheckOpinionQualfieds.replace(
              /id/g,
              '"id"'
            );
            item.bpmCheckOpinionQualfieds = item.bpmCheckOpinionQualfieds.replace(
              /type/g,
              '"type"'
            );
            item.bpmCheckOpinionQualfieds = item.bpmCheckOpinionQualfieds.replace(
              /name/g,
              '"name"'
            );
            let bpmCheckOpinionQualfieds = JSON.parse(
              item.bpmCheckOpinionQualfieds
            );
            bpmCheckOpinionQualfieds.find(qual => {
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
    checkExportTime() {
      let isRightTime =
        this.handleCheckExportTime(this.startDate) ||
        this.handleCheckExportTime(this.endDate) ||
        this.handleCheckExportTime(this.djDateStr);
      if (!isRightTime) {
        this.$message.warning(
          "导出数据的申请时间或结束时间或实际点将时间周期不可超出180天"
        );
        return false;
      }
      return true;
    },
    handleCheckExportTime(applyData) {
      if (!applyData || !applyData.length) {
        return false;
      }
      let start = new Date(applyData[0].substring(0, 10));
      let end = new Date(applyData[1].substring(0, 10));
      if (end - start > 180 * 24 * 60 * 60 * 1000) {
        return false;
      }
      return true;
    },
    exportExcel() {
      if (!this.hasPower()) return;
      if (!this.checkExportTime()) return;
      const loading = this.$loading({
        lock: true,
        text: "正在导出报表请稍后",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let pageBean = { pageBean: null, querys: this.getQuerys() };
      this.$http
        .post("${portal}/assp/djApplyBase/v1/djQuery", pageBean)
        .then(res => {
          this.exportList = res.data.rows;
          if (this.exportList.length > 0) {
            this.export2Excel();
          } else {
            this.$message.warning("统计报表暂无数据,无法导出!");
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    export2Excel() {
      let djsTypeArray = this.djsTypeArray;
      let statusArray = this.statusArray;
      let evaluationModeMap = this.evaluationModeMap;
      require.ensure([], () => {
        let tHeader = [
          "主题",
          "流程编号",
          "点将类型",
          "点将师",
          "点将时间",
          "商场名称",
          "商场组织编码",
          "所属事业部",
          "所属线别",
          "申请人名称",
          "申请人账号",
          "申请时间",
          "状态",
          "当前节点",
          "当前处理人",
          "评价方式"
        ];
        let filterVal = [
          { key: "bpmProInstSubject" },
          { key: "bpmProInstId" },
          {
            formatRow: function(row) {
              return djsTypeArray[row.djsType] || row.djsType;
            }
          },
          { key: "djsName" },
          {
            formatRow: function(row) {
              if (row.startTime) {
                return (
                  moment(row.startTime).format("YYYY-MM-DD") +
                  "至" +
                  moment(row.endTiime).format("YYYY-MM-DD")
                );
              } else if (row.predictStartTime) {
                return (
                  moment(row.predictStartTime).format("YYYY-MM-DD") +
                  "至" +
                  moment(row.predictEndTiime).format("YYYY-MM-DD")
                );
              } else {
                return "无";
              }
            }
          },
          {
            formatRow: function(row) {
              return row.djsType === "JTNBDJ" ? "" : row.orgName;
            }
          },
          {
            formatRow: function(row) {
              return row.djsType === "JTNBDJ" ? "" : row.orgId;
            }
          },
          { key: "businessOnline" },
          { key: "orgBelongClassifyName" },
          { key: "djApplicant" },
          { key: "djApplicantNo" },
          { key: "bpmProInstCreateTime" },
          {
            formatRow: function(row) {
              var item = statusArray.find(v => {
                if (typeof v.value === "object") {
                  return v.value.includes(row.bpmProInstStatus);
                } else {
                  return v.value == row.bpmProInstStatus;
                }
              });
              if (item == undefined) {
                return row.bpmProInstStatus;
              }
              return item.text;
            }
          },
          { key: "bpmTaskName" },
          { key: "bpmCheckOpinionQualfiedNames" },
          {
            formatRow: function(row) {
              return evaluationModeMap[row.evaluationMode];
            }
          }
        ];
        // 集成家居-展示设计 需要增加编号
        if (this.isYG0ZSSJDJ) {
          tHeader.splice(1, 0, "编号");
          filterVal.splice(1, 0, "number");
        }
        let title = "集团点将查询列表";
        const data = this.formatJson(filterVal, this.exportList);
        export_json_to_excel(tHeader, data, title);
      });
    },
    formatJson(filterVal, jsonData) {
      return jsonData.map(v =>
        filterVal.map(j => {
          if (j.formatRow) {
            return j.formatRow(v);
          } else {
            return v[j.key];
          }
        })
      );
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      //
      this.pagination.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pagination.page = currentPage;
      this.search();
    }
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

.search-panel .el-form-item--mini.el-form-item, .search-panel .el-form-item--small.el-form-item {
  margin-bottom: 10px;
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

<template>
  <div>
    <el-container style="margin: 0 auto">
      <el-header ref="searchPanel" height="60px;" class="searchSection">
        <el-form
          class="search-panel"
          :inline="true"
          label-position="right"
          size="small"
        >
          <el-form-item label="所属事业部">
            <ht-select
              v-model="businessLineId"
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
          <template v-if="businessLineId === 'OP-ZZAO'">
            <el-form-item label="商场所在事业部">
              <ht-select
                v-model="k3_belong_id"
                :options="rootMarketClassify"
                :props="{ key: 'value', value: 'label' }"
                :filterable="true"
                placeholder="全部"
                clearable
              />
            </el-form-item>
          </template>
          <el-form-item label="评价方式">
            <ht-select
              style="width: 150px"
              v-model="evaluationMode"
              :options="evaluationModeList"
              :filterable="true"
              placeholder="全部"
              clearable
            />
          </el-form-item>
          <el-form-item label="评价时间">
            <el-date-picker
              v-model="evaluateTime"
              type="datetimerange"
              value-format="yyyy-MM-dd HH:mm:ss"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-input
              size="small"
              clearable
              placeholder="请输入编号/标题/点将师等关键词进行查询"
              prefix-icon="el-icon-search"
              v-model="queryStr"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button
              type="primary"
              size="small"
              icon="el-icon-search"
              style="margin-left: 0"
              @click="search(true)"
              >搜索
            </el-button>
            <el-button
              v-if="hasPermission('shopEvaluateSearchExport')"
              type="primary"
              size="small"
              @click="exportData()"
              icon="el-icon-right"
              >导出
            </el-button>
            <input
              type="file"
              accept="xlsx/xls"
              name="file"
              v-show="false"
              ref="fileToUpload"
              @change="fileSelected"
            />
          </el-form-item>
        </el-form>
      </el-header>
      <el-main>
        <el-table
          :data="data"
          ref="table"
          border
          v-loading.fullscreen.lock="loading"
          style="width: 100%"
          v-el-height-adaptive-table="{ bottomOffset: 100 }"
          height="400"
        >
          <el-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <af-table-column prop="instSubject" label="标题" align="center">
          </af-table-column>
          <el-table-column
            prop="instId"
            label="流程编号"
            align="center"
            width="200"
          >
          </el-table-column>
          <el-table-column
            prop="categoryName"
            label="所属事业部"
            align="center"
            width="200"
          >
          </el-table-column>
          <el-table-column
            prop="djType"
            align="center"
            label="点将类型"
            width="150"
          >
            <template slot-scope="scope">
              {{ djsTypeArray[scope.row.djType] || scope.row.djType }}
            </template>
          </el-table-column>
          <af-table-column label="点将师" align="center" prop="djsName">
          </af-table-column>
          <af-table-column label="组织编码" align="center" prop="orgNo">
          </af-table-column>
          <el-table-column
            label="商场名称"
            width="150"
            align="center"
            prop="orgName"
          >
          </el-table-column>
          <el-table-column
            prop="userName"
            align="center"
            label="用户名"
            width="100"
          />
          <el-table-column
            prop="evaluationMode"
            align="center"
            label="评价方式"
            width="100"
          >
          </el-table-column>
          <el-table-column
            prop="djsSpeciality"
            align="center"
            label="首评专业性"
            width="100"
          />
          <el-table-column
            prop="djsTimeliness"
            align="center"
            label="首评及时性"
            width="100"
          />
          <el-table-column
            prop="djsSatisfaction"
            align="center"
            label="首评满意度"
            width="100"
          />
          <el-table-column
            prop="djsEffect"
            align="center"
            label="首评点将成效(效果)"
            width="100"
          />
          <el-table-column
            prop="djsProfession"
            align="center"
            label="首评点将人员的专业性(技能、效率、态度)"
            width="150"
          />
          <el-table-column
            prop="improvementComment"
            label="商场需点将人员需改进/突破/提升方面"
            width="150"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :content="scope.row.improvementComment"
                placement="top-start"
              >
                <span class="hiddenHeight">
                  {{ scope.row.improvementComment }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            prop="evaluationReason"
            align="center"
            label="首评原因"
            width="200"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :content="scope.row.evaluationReason"
                placement="top-start"
              >
                <span class="hiddenHeight">
                  {{ scope.row.evaluationReason }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            prop="content"
            align="center"
            label="首评内容"
            width="250"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :content="scope.row.content"
                placement="top-start"
              >
                <span class="hiddenHeight">
                  {{ scope.row.content }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            prop="score"
            align="center"
            label="首评评分"
            width="100"
          />
          <el-table-column
            prop="createDt"
            align="center"
            label="首评时间"
            width="160"
          />
          <el-table-column
            prop="djsSpecialityAppend"
            align="center"
            label="追评专业性"
            width="100"
          />
          <el-table-column
            prop="djsTimelinessAppend"
            align="center"
            label="追评及时性"
            width="100"
          />
          <el-table-column
            prop="djsSatisfactionAppend"
            align="center"
            label="追评满意度"
            width="100"
          />
          <el-table-column
            prop="djsEffectAppend"
            align="center"
            label="追评点将成效(效果)"
            width="100"
          />
          <el-table-column
            prop="djsProfessionAppend"
            align="center"
            label="追评点将人员的专业性(技能、效率、态度)"
            width="150"
          />
          <el-table-column
            prop="evaluationReasonAppend"
            align="center"
            label="追评原因"
            width="200"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :content="scope.row.evaluationReasonAppend"
                placement="top-start"
              >
                <span class="hiddenHeight">
                  {{ scope.row.evaluationReasonAppend }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            prop="contentAppend"
            align="center"
            label="追评内容"
            width="250"
          >
            <template slot-scope="scope">
              <el-tooltip
                class="item"
                effect="dark"
                :content="scope.row.contentAppend"
                placement="top-start"
              >
                <span class="hiddenHeight">
                  {{ scope.row.contentAppend }}
                </span>
              </el-tooltip>
            </template>
          </el-table-column>
          <el-table-column
            prop="scoreAppend"
            align="center"
            label="追评评分"
            width="100"
          />
          <el-table-column
            prop="createTimeAppend"
            align="center"
            label="追评时间"
            width="160"
          />
        </el-table>
      </el-main>
      <el-footer height="50px">
        <el-row type="flex" justify="end">
          <el-pagination
            value-format="yyyy-MM-dd"
            small
            :disabled="loading"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="pageBean.page"
            :page-sizes="[10, 20, 50, 100, 200, 300]"
            :page-size="pageBean.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pageBean.total"
          ></el-pagination>
        </el-row>
      </el-footer>
    </el-container>
  </div>
</template>

<script>
import req from "@/request.js";
import Permission from "@/mixins/permission.js";

const djsInfoEdit = () => import("@/components/assp/djs/djsInfoEdit.vue");
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import CurrentUser from "@/currentUser.js";
import { mapState } from "vuex";
import moment from "moment";
let that;
export default {
  name: "djsInfoList",
  mixins: [Permission],
  components: {
    djsInfoEdit,
    HtSelectDic
  },
  data() {
    var evaluateTime = [
      moment(new Date().getTime() - 180 * 24 * 60 * 60 * 1000).format(
        "YYYY-MM-DD"
      ) + " 00:00:00",
      moment(new Date().getTime()).format("YYYY-MM-DD") + " 23:59:59"
    ];
    return {
      isSuperAdmin: false,
      isClassifyManager: false,
      isDepartmentAdmin: false,
      isDjDataAdmin: false,
      isCommentChecker: false,
      data: [],
      loading: false,
      businessLineId: "",
      departmentId: "",
      pointWillType: null,
      queryStr: "",
      marketClassify: [],
      k3_belong_id: "",
      rootMarketClassify: [], // UC 所有营销线
      djsList: [], // 列表格式化
      djsTypeSelect: [], // 筛选条件
      djsTypeArray: [],
      dicDjTypeList: [], // 原始值
      pageBean: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      evaluationMode: "",
      evaluationModeList: [
        {
          key: "1",
          value: "经销商评价"
        },
        {
          key: "2",
          value: "系统评价"
        }
      ],
      dialogFormVisible: false,
      form: {
        name: "",
        region: "",
        date1: "",
        date2: "",
        delivery: false,
        type: [],
        resource: "",
        desc: "",
        time: ""
      },
      evaluateTime: evaluateTime,
      params: {}
    };
  },
  computed: {},
  watch: {
    "$route.path": function(newVal, oldVal) {
      if (newVal == "shopEvaluateSearch") this.search();
    }
  },
  created() {
    this.isCommentChecker = this.$currentUser.hasAuthority(
      "asspCommentChecker"
    );
    this.isSuperAdmin =
      this.$currentUser.isAsspAdmin() ||
      this.$currentUser.isAsspGroupAdmin() ||
      this.$currentUser.isAsspSysAdmin();
    if (!this.isSuperAdmin)
      this.isClassifyManager = this.$currentUser.isMarketClassifyManager();
    if (!this.isSuperAdmin && !this.isClassifyManager)
      this.isDepartmentAdmin = this.$currentUser.isDepartmentAdmin();
    if (
      !this.isSuperAdmin &&
      !this.isClassifyManager &&
      !this.isDepartmentAdmin
    )
      this.isDjDataAdmin = this.$currentUser.isDjGroupAdmin();
    this.$store
      .dispatch("ucenterDic/myClassifyAndDjType", [1, 1])
      .then(resp => {
        this.marketClassify = resp;
        this.$store.dispatch("ucenterDic/getAllDjType").then(resp => {
          this.djsTypeArray = resp;
          if (this.isSuperAdmin || this.isDjDataAdmin) {
            this.search(true);
          } else if (this.isClassifyManager || this.isDepartmentAdmin) {
            if (this.marketClassify[0]) {
              this.businessLineId = this.marketClassify[0].businessLineId;
              this.djsTypeSelect = this.marketClassify[0].djTypeList;
            }
            if (this.isDepartmentAdmin) {
              if (this.djsTypeSelect[0]) {
                this.pointWillType = this.djsTypeSelect[0].djType;
              }
            }
            this.search(true);
          }
        });
      });
    this.$store.dispatch("ucenterDic/actionLoadDic").then(resp => {
      this.rootMarketClassify = resp.ROOT_market_classify;
    });
  },
  mounted() {},
  methods: {
    hasPower() {
      if (!this.marketClassify || !this.marketClassify.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      if (this.isSuperAdmin) {
        return true;
      } else if (this.isClassifyManager) {
        if (this.businessLineId) {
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
    fileSelected() {
      var file = this.$refs.fileToUpload.files[0];
      var array = file.name.split(".");
      var ext = array[array.length - 1].toLocaleLowerCase();
      if (ext != "xlsx" && ext != "xls") {
        this.$message.error("请上传xlsx或xls文件");
        return;
      }
      let url = `${window.context.portal}/assp/djsInfo/v1/importExcel`;
      var formData = new FormData();
      formData.append("file", file);
      this.loading = true;
      req
        .post(url, formData, "multipart/form-data")
        .then(res => {
          if (res.data.state) {
            this.$message.success(res.data.message);
            this.search();
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    onConfirm(data) {
      let djsInfo = {
        isDel: 0,
        userId: data.id,
        id: data.id,
        fullName: data.name,
        sex: data.sex,
        jobNumber: data.no,
        mobile: data.mobile,
        entryTime: data.joinDate + " 00:00:00",
        businessLineId: data.businessLineId,
        businessLineName: data.businessLineName,
        deptId: data.departmentId,
        deptName: data.departmentName,
        canStartFlow: "1",
        djType: data.pointWillType
      };
      let url = window.context.portal + "/assp/djsInfo/v1/save";
      req.post(url, djsInfo).then(res => {
        if (res.data.state) {
          this.$refs.UCPointWillDialog.handleClose();
          this.$message.success(res.data.message);
          this.$router.push("/pointGeneralEdit/" + djsInfo.id);
        } else {
          this.$message.warning(res.data.message);
        }
      });
    },

    //同步UC
    synchronization(id) {
      const loading = this.$loading({
        lock: true,
        text: "正在同步中",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      let url =
        `${window.context.portal}/assp/djsInfo/v1/synchronization?id=` + id;
      req
        .get(url)
        .then(res => {
          this.$message.success(res.data.message);
          this.search();
        })
        .finally(() => {
          loading.close();
        });
    },
    handleSizeChange: function(size) {
      //每页下拉显示数据
      this.pageBean.pageSize = size;
      this.search();
    },
    handleCurrentChange: function(currentPage) {
      //点击第几页
      this.pageBean.page = currentPage;
      this.search();
    },
    getQuerys(resetPage) {
      if (resetPage) {
        this.pageBean = { page: 1, pageSize: 20, total: 0 };
      }
      let pageBean = { pageBean: this.pageBean };
      let querys = [];

      querys.push({
        group: "main",
        property: "evaluation_type",
        value: "1",
        operation: "EQUAL",
        relation: "AND"
      });
      if (this.evaluationMode) {
        querys.push({
          group: "main",
          operation: "EQUAL",
          relation: "AND",
          property: "com.evaluation_mode",
          value: this.evaluationMode
        });
      }
      if (this.departmentId) {
        querys.push({
          property: "deptId",
          value: this.departmentId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessLineId) {
        querys.push({
          property: "BUSINESS_ONLINE_ID_",
          value: this.businessLineId,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.pointWillType) {
        querys.push({
          property: "dj_type",
          value: this.pointWillType,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.businessLineId === "OP-ZZAO" && this.k3_belong_id) {
        querys.push({
          property: "k3_belong_id",
          value: this.k3_belong_id,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      if (this.queryStr) {
        querys.push({
          group: "more",
          property: "SUBJECT_",
          value: this.queryStr,
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          group: "more",
          property: "inst_id",
          value: this.queryStr,
          operation: "LIKE",
          relation: "OR"
        });
        querys.push({
          group: "more",
          property: "DJS_NAME_",
          value: this.queryStr,
          operation: "LIKE",
          relation: "OR"
        });
      }
      if (this.evaluateTime) {
        querys.push({
          group: "main",
          property: "create_time",
          value: this.evaluateTime,
          operation: "BETWEEN",
          relation: "AND"
        });
      }
      pageBean.querys = querys;
      pageBean.sorter = [
        {
          direction: "DESC",
          property: "create_time"
        }
      ];
      return pageBean;
    },
    search(resetPage) {
      if (!this.hasPower()) {
        this.loading = false;
        return;
      }
      this.loading = true;
      req
        .post(
          "${portal}/assp/djsComment/v1/getDjsCommentList",
          this.getQuerys(resetPage)
        )
        .then(response => {
          this.data = response.data.data.rows;
          this.pageBean = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
        })
        .finally(() => {
          this.loading = false;
        });
    },
    checkExportTime() {
      let applyData = this.evaluateTime;
      if (!applyData || !applyData.length) {
        this.$message.warning("导出数据的评价时间周期不可超出180天");
        return false;
      }
      let start = new Date(applyData[0].substring(0, 10));
      let end = new Date(applyData[1].substring(0, 10));
      if (end - start > 180 * 24 * 60 * 60 * 1000) {
        this.$message.warning("导出数据的评价时间周期不可超出180天");
        return false;
      }
      return true;
    },
    exportData(type) {
      if (!this.hasPower()) return;
      if (!this.checkExportTime()) return;
      let url = "dj/djsCommentExport";
      this.$store
        .dispatch(url, this.getQuerys())
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "商场评价查询.xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "商场评价查询.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
            this.loading = false;
          }
        })
        .catch(error => {
          console.error(error);
        });
    }
  }
};
</script>

<style scoped lang="scss">
::v-deep {
  .hiddenHeight {
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .searchSection .el-form-item {
    margin-right: 30px;
  }
  .el-form-item__label {
    text-align: left;
  }
  .recordDialog {
    .el-form-item__content {
      display: inline-block;
      width: 300px;
    }
    .el-form-item__label {
      width: 120px;
      text-align: right;
    }
    .el-date-editor {
      width: 300px;
    }
  }
}
</style>
<style>
.el-tooltip__popper {
  max-width: 70vw;
}
</style>

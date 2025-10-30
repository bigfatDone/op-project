<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        @handle-select="handleSelect"
        :showSearchBtn="true"
        ref="searchArea"
      >
        <template v-slot:button>
          <el-button
            type="primary"
            v-if="hasPermission('assp_subsidy_add_activity')"
            @click="handleClick(null, 'add')"
            >+ 创建活动</el-button
          >
        </template>
      </search-area>
    </div>
    <div class="activeTable">
      <el-table
        :data="tableData"
        border
        v-loading="loading"
        height="70vh"
        style="width: 100%"
        class="tableSeciton"
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="selection" width="55"> </el-table-column> -->
        <template v-for="(item, itemIndex) in tableHeader">
          <el-table-column
            v-if="item.type"
            :key="itemIndex"
            :type="item.type"
            width="55"
            align="center"
          ></el-table-column>
          <el-table-column
            v-else-if="item.label === '所属事业部'"
            :key="itemIndex"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              {{
                scope.row.mainProject == null ? "" : scope.row.flowClassifyName
              }}
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="item.label === '补贴类型'"
            :key="itemIndex"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              {{
                scope.row.mainProject == null
                  ? ""
                  : scope.row.mainProject.typeName
              }}
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="item.label === '版本号'"
            :key="itemIndex"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              {{
                scope.row.mainProject == null
                  ? ""
                  : scope.row.mainProject.versionNo
              }}
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="item.label === '所属年份'"
            :key="itemIndex"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              {{
                scope.row.mainProject == null ? "" : scope.row.mainProject.year
              }}
            </template>
          </el-table-column>
          <el-table-column
            v-else-if="item.label === '状态'"
            :key="itemIndex"
            :prop="item.prop"
            :label="item.label"
            :min-width="item.width"
            align="center"
          >
            <template slot-scope="scope">
              <span v-if="scope.row.status === 1">已上线</span>
              <span v-else style="color:red;">已下线</span>
            </template>
          </el-table-column>
          <el-table-column
            v-else
            :key="itemIndex"
            :prop="item.prop"
            :label="item.label"
            :min-width="item.width"
            align="center"
          ></el-table-column>
        </template>
        <el-table-column fixed="right" label="操作" width="300" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="handleClick(scope.row, 'toApplyDetail')"
              >活动申请明细</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleClick(scope.row, 'edit')"
              >编辑</el-button
            >
            <el-button
              @click="handleClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
              v-if="scope.row.status === 0"
            >
              上线
            </el-button>
            <el-button
              @click="handleClick(scope.row, 'changeStatus')"
              type="text"
              size="small"
              v-if="scope.row.status === 1"
            >
              下线
            </el-button>
            <el-button
              :disabled="scope.row.processType === '1'"
              type="text"
              size="small"
              @click="handleClick(scope.row, 'del')"
              v-if="
                hasPermission('assp_subsidy_delete_activity') &&
                  scope.row.status == 0
              "
              style="color:red;"
              >删除</el-button
            >
            <el-button
              v-if="
                scope.row.mainProject.type === 11 &&
                  hasPermission('start_yxbt_ty')
              "
              type="text"
              size="small"
              @click="onStartTb(scope.row)"
              >发起填报</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
    <customerServiceRobot sessionAsk="查补贴"></customerServiceRobot>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import { getAsspApiParams } from "@/helper";
import Permission from "@/mixins/permission";
import subsidyMarketing from "@/api/subsidyMarketing";
import PageBus from "@/components/eipControl/bus/PageBus.js";
import { defineComponent, ref } from "vue-demi";
import { useMergeClassify } from "./composables/useMergeClassify";
import { useSystemSelect } from "./composables/useProject";
import { HookFunction } from "@oppein/oppein-component";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import customerServiceRobot from "@/components/customerServiceRobot/index";

const { useDictData } = HookFunction;

export default defineComponent({
  mixins: [Permission],
  components: {
    SubsidySelect,
    SearchArea,
    customerServiceRobot
  },
  setup() {
    const loading = ref(false);
    const { getProjectMergeClassify, getSortClassify } = useMergeClassify();

    const { yeasList } = useSystemSelect();
    const { ROOT_market_classify, getDictData } = useDictData([
      "ROOT_market_classify"
    ]);

    return {
      getProjectMergeClassify,
      ROOT_market_classify,
      yeasList,
      getDictData,
      loading,
      getSortClassify
    };
  },
  data() {
    return {
      formKey: "yxhdtb",
      tableData: [],
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        type: "",
        searchKey: "",
        year: "",
        status: 1
      },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classify_code",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "全部补贴类型",
          key: "subType",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "年份",
          key: "year",
          type: "base",
          options: this.yeasList.map(item => {
            return {
              label: item.year,
              value: item.year
            };
          })
        },
        {
          formType: "daterange",
          key: "daterange",
          type: "base"
        },
        {
          formType: "input",
          key: "searchKey",
          placeholder: "请输入活动名称关键词",
          type: "base"
        },
        {
          formType: "select",
          key: "status",
          placeholder: "请选择活动状态",
          type: "base",
          options: [
            {
              label: "上线",
              value: 1
            },
            {
              label: "下线",
              value: 0
            }
          ]
        }
      ],
      tableHeader: [
        {
          type: "index",
          label: "序号"
        },
        {
          prop: "activityName",
          label: "活动名称",
          width: 380
        },
        {
          prop: "classifyName",
          label: "所属事业部",
          width: 180
        },
        {
          prop: "typeName",
          label: "补贴类型",
          width: 180
        },
        {
          prop: "year",
          label: "所属年份",
          width: 120
        },
        {
          prop: "versionNo",
          label: "版本号",
          width: 130
        },
        {
          prop: "startDt",
          label: "活动开始时间",
          width: 180
        },
        {
          prop: "endDt",
          label: "活动结束时间",
          width: 180
        },
        {
          prop: "creator",
          label: "创建人",
          width: 130
        },
        {
          prop: "createDt",
          label: "创建时间",
          width: 180
        },
        {
          prop: "lastUpdator",
          label: "最后更新人",
          width: 130
        },
        {
          prop: "lastUpdateDt",
          label: "更新时间",
          width: 180
        }
      ],
      searchParams: {},
      classidyLists: [],
      relationshipLists: [],
      loading: false
    };
  },
  watch: {
    "searchParams.classify_code"(val, oldVal) {
      this.searchParams["t2.type"] = "";
      if (!val) return;
      this.maintainRelationship().then(res => {
        this.paramsConfig[1].options = res.reduce((prev, cur) => {
          // isNotExist 判断去重
          const isNotExist = !prev.some(item => {
            return item.value == cur.businessType;
          });
          if (isNotExist) {
            prev.push({
              value: cur.businessType,
              label: cur.businessTypeName
            });
          }
          return prev;
        }, []);
      });
    }
  },
  methods: {
    onStartTb(row) {
      if (!row.status) {
        this.$message.warning("活动未上线，不可发起！");
        return;
      }
      const currentTime = new Date().getTime();
      const startDt = new Date(row.mainProject.startDt).getTime();
      const endDt = new Date(row.mainProject.endDt).getTime();
      const activityStartDt = new Date(row.startDt).getTime();
      const activityEndDt = new Date(row.endDt).getTime();
      if (
        currentTime < startDt ||
        currentTime > endDt ||
        currentTime < activityStartDt ||
        currentTime > activityEndDt
      ) {
        let userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        this.$message.warning(
          userInfo.attributes.departmentType == "oppein"
            ? "不可发起，当前时间已超过制度的版本时效或活动的有效时间！"
            : "不可发起，当前时间已超过制度的版本时效或活动有效时间！请联系商场管理员。"
        );
        return;
      }
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      queryOb["activityId"] = row.id;
      queryOb["activityName"] = row.activityName;
      queryOb["mainProject"] = row.mainProject;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      this.$router.push({
        name: "flowStart",
        query: {
          flowKey: row.mainProject.defKey
        },
        params: {
          category: FLOW_CATEGORY.YXBT
        }
      });
    },
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.id;
      });
    },
    handleSelect() {},
    search() {
      let param = JSON.parse(JSON.stringify(this.searchParams));
      let postData = {};
      if (param.classify_code) {
        postData.classifyCodeList = [param.classify_code];
      } else {
        postData.classifyCodeList = this.paramsConfig[0].options.map(
          item => item.value
        );
      }
      postData.type = param.subType;
      postData.searchKey = param.searchKey;
      if (param.daterange && param.daterange.length > 0) {
        postData.startTime = param.daterange[0];
        postData.endTime = param.daterange[1];
      }
      postData.status = param.status;
      postData.year = param.year;
      postData.pageBean = {
        page: this.params.pageBean.page,
        pageSize: this.params.pageBean.pageSize
      };
      Object.assign(this.params, postData);
      this.getLists();
    },
    handleClick(row, type) {
      if (type === "add" || type === "edit") {
        let action = "";
        let id = "";
        let boAlias = "";
        let formKey = "";
        let projectType = "";
        let query = {};
        if (type === "add") {
          action = "add";
          boAlias = "";
          formKey = "";
          query = {
            boAlias,
            formKey,
            projectType
          };
        } else {
          id = row.id;
          boAlias = row.boAlias || "yxhdjbxx";
          formKey = row.formKey || "jtyxbthd";
          action = "edit";
          projectType = row.mainProject && row.mainProject.type;
          query = {
            boAlias,
            formKey,
            id,
            projectType
          };
        }
        this.$router.push({
          path: `marketSubsidyActivityPage/${action}`,
          query
        });
      } else if (type === "toApplyDetail") {
        this.$router.push({
          name: "marketSubsidyDetailList",
          query: {
            activeId: row.id
          }
        });
      }
      let params = {
        ids: row ? [row.id] : []
      };
      if (type === "del" || type === "changeStatus") {
        if (type === "del") {
          if (row.status === 1) {
            this.$message.warning("上线的活动不能直接删除！");
            return;
          }
          this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              this.sentRequest("subsidyMarketing/subsidiesActivityRemove", [
                row.id
              ]);
            })
            .catch(() => {});
        } else {
          params.status = row.status === 1 ? 0 : 1;
          this.$confirm("是否更改状态?", "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          })
            .then(() => {
              this.sentRequest(
                "subsidyMarketing/subsidiesActivitySwitchStatus",
                {
                  id: row.id,
                  status: params.status
                }
              );
            })
            .catch(() => {});
        }
      }
    },
    sentRequest(action, data) {
      this.$store
        .dispatch(action, data)
        .then(res => {
          if (res.status === 200) {
            let resText = action.includes("subsidiesActivityRemove")
              ? "删除"
              : "修改状态";
            this.$message.success(`${resText}成功`);
            this.getLists();
          }
        })
        .catch({});
    },
    handleClickAll(type, status) {
      if (this.selectedList.length < 1) {
        return false;
      }
      let params = {
        ids: this.selectedList
      };
      if (type === "del") {
        params.deleted = 1;
        this.$confirm("删除后不可恢复，请确认是否继续删除?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            sentRequest();
          })
          .catch(() => {});
      } else {
        params.status = status === 1 ? 1 : 0;
        this.$confirm("是否更改状态?", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
          .then(() => {
            sentRequest();
          })
          .catch(() => {});
      }
      let _this = this;
      function sentRequest() {
        _this.$store
          .dispatch("subsidyMarketing/updateOneColumn", params)
          .then(res => {
            if (res.status === 200) {
              let resText = type === "del" ? "删除" : "修改状态";
              _this.$message.success(`${resText}成功`);
              _this.getLists();
            }
          })
          .catch({});
      }
    },
    getLists() {
      this.loading = true;
      this.$store
        .dispatch("subsidyMarketing/subsidiesActivity", this.params)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            let data = res.data.data;
            this.params.pageBean.total = data.total;
            this.tableData = data.rows.map(item => {
              const allClassify = [
                ...this.ROOT_market_classify,
                {
                  value: "OP-JTGG",
                  label: "集团公共事业部"
                }
              ];
              console.log(allClassify, "allClassify");
              const classifyObj = allClassify.find(
                v => v.value === item.flowClassifyCode
              );
              item.flowClassifyName = classifyObj && classifyObj.label;
              return item;
            });
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    // 获取维护关系
    maintainRelationship() {
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      if (this.searchParams.classify_code) {
        postData.querys.push(
          getAsspApiParams(
            "businessOnlineId",
            this.searchParams.classify_code,
            "main",
            "EQUAL",
            "AND"
          )
        );
      }
      // if (this.searchParams.business_type) {
      //   postData.querys.push(
      //     getAsspApiParams(
      //       "businessType",
      //       this.searchParams.business_type,
      //       "main",
      //       "EQUAL",
      //       "AND"
      //     )
      //   );
      // }
      return new Promise((resolve, reject) => {
        this.$store
          .dispatch("subsidyMarketing/shopFlowSelectListJson2", postData)
          .then(res => {
            if (res.status === 200) {
              resolve(res.data.rows);
            }
          });
      });
    },
    // 数组对象去重
    reduceFn(params, attr) {
      var result = [];
      var obj = {};
      for (var i = 0; i < params.length; i++) {
        if (!obj[params[i][attr]]) {
          result.push(params[i]);
          obj[params[i][attr]] = true;
        }
      }
      return result;
    },
    async getPermissionLineCo() {
      const res1 = await this.maintainRelationship();
      let relationshipLine = new Set();
      res1.map(item => {
        relationshipLine.add(item.businessOnlineId);
      });
      const res = await subsidyMarketing.getPermissionLineCo();
      if (res.status) {
        const options = res.data
          .filter(item => {
            return relationshipLine.has(item.belongMarketClassify);
          })
          .map(item => {
            item = {
              value: item.belongMarketClassify,
              label: item.belongDepartmentName || item.name
            };
            return item;
          });
        this.paramsConfig[0].options = this.getSortClassify(
          this.getProjectMergeClassify(options)
        );
      }
    }
  },
  created() {
    PageBus.$on("acticityPage", () => {
      this.search();
    });
  },
  async mounted() {
    await this.getPermissionLineCo();
    await this.getDictData();
    setTimeout(() => {
      this.search();
    }, 1000);
  }
});
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 30px;
  margin-bottom: 30px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>

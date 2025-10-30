<template>
  <div class="acticity-list">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showAdvanceBtn="false"
        @update:params="update"
        ref="searchArea"
      >
      </search-area>
      <div class="buttonSection">
        <el-button
          v-if="hasPermission('fillInListExport')"
          type="primary"
          @click="exportData"
          >导出</el-button
        >
        <el-button
          type="primary"
          @click="exportData('simple')"
          v-if="showSample && hasPermission('fillInListExportSample')"
          >导出样品</el-button
        >
      </div>
    </div>
    <div class="activeTable">
      <el-table
        v-loading="loading"
        :data="tableData"
        height="70vh"
        border
        style="width: 100%"
        class="tableSeciton"
        ref="multipleTable"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          v-for="(list, index) in thistableHeader.header"
          :label="list.label"
          width="200"
          :prop="list.attr"
          :key="index"
        >
          <template slot-scope="scope">
            <span v-if="list.attr === 'material'">
              <span
                v-for="(item, index) in materialList(scope.row.material)"
                :key="index"
              >
                {{ item.url }}<br />
              </span>
            </span>
            <span v-else-if="list.attr === 'putTime'">
              {{ scope.row.putStartDtNoe }}-{{ scope.row.putEndDtNoe }}</span
            >
            <span
              v-else-if="
                [
                  '是否为2021年新入驻商场',
                  '是否达标',
                  '三大空间上样是否达标',
                  '智能马桶专区是否达标(综合店面)',
                  '花洒专区是否达标',
                  '淋浴房专区是否达标',
                  '是否有淋浴房专卖店',
                  '智能马桶专区是否达标',
                  '样品是否按平面图设计要求完整下单'
                ].includes(list.label)
              "
            >
              {{ scope.row[list.attr] ? "是" : "否" }}</span
            >
            <span v-else-if="['饰品是否达标'].includes(list.label)">
              {{
                scope.row[list.attr] == 1
                  ? "是"
                  : scope.row[list.attr] == 2
                  ? "整装店不作配发要求"
                  : "否"
              }}</span
            >
            <span
              v-else-if="
                [
                  '是否按2021年《卫浴商场装饰材料订购配置表》选材',
                  '是否享受设计费补贴'
                ].includes(list.label)
              "
            >
              {{
                scope.row[list.attr] == 1
                  ? "是"
                  : scope.row[list.attr] == 2
                  ? "整装店不作配发要求"
                  : "否(不予补贴)"
              }}</span
            >
            <span v-else>{{ scope.row[list.attr] }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="examine(scope.row, 'view')"
              >查看</el-button
            >
            <el-button
              v-if="showSample"
              type="text"
              size="small"
              @click="opentableDialog(scope.row)"
              >样品表</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <detailstSampleDialog
        :dialogTableVisible.sync="dialogTableVisible"
        :instId="instId"
      ></detailstSampleDialog>
      <el-pagination
        @size-change="getLists()"
        @current-change="getLists()"
        :current-page.sync="params.pageNum"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageSize"
        :total="params.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import detailstSampleDialog from "./components/detailstSampleDialog.vue";
import uc from "@/api/uc";
import fillIntabelHeaderlists from "@/fillIntabelHeaderlists.js";
import subsidyMixin from "./subsidyMixin";
import Permission from "@/mixins/permission";

export default {
  mixins: [subsidyMixin, Permission],
  components: {
    SubsidySelect,
    SearchArea,
    detailstSampleDialog
  },
  filters: {
    translateStatus(status) {
      switch (status) {
        case "running":
          return "运行中";
        case "end":
          return "结束";
        case "draft":
          return "草稿";
        case "back":
          return "驳回";
        case "backToStart":
          return "驳回到发起人";
        case "revoke":
          return "撤回";
        case "revokeToStart":
          return "撤回到发起人";
        case "manualend":
          return "人工结束";
        case "adminmanualend":
          return "管理员结束";
        default:
          break;
      }
    }
  },
  watch: {
    "searchParams.classifyCode"(val) {
      if (val) {
        this.searchParams.activityType = "";
        this.searchParams.instStatus = "";
        this.searchParams.nodeId = "";
        this.searchParams.processKey = "";
        this.searchParams.keyWord = "";
        this.maintainRelationship("type");
      }
    },
    "searchParams.activityType"(val) {
      if (val) {
        this.searchParams.instStatus = "";
        this.searchParams.nodeId = "";
        this.searchParams.processKey = "";
        this.searchParams.keyWord = "";
        this.maintainRelationship("flow");
      }
    },
    "searchParams.processKey"(val) {
      if (val) {
        this.searchParams.instStatus = "";
        this.searchParams.nodeId = "";
        this.searchParams.keyWord = "";
      }
    }
  },
  computed: {
    showSample() {
      return ["yjjzzgjh", "desybyjjzzgjh", "dssybyjzzjh"].includes(
        this.params.processKey
      )
        ? true
        : false;
    }
  },
  data() {
    return {
      tableData: [],
      params: {
        pageSize: 20, //类型：Number  必有字段  备注：页码大小
        pageNum: 1,
        classifyCode: "",
        activityType: "",
        processKey: "",
        keyWord: "",
        total: 0
      },
      selectedList: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classifyCode",
          type: "base",
          defVal: "",
          isClearable: false,
          options: []
        },
        {
          formType: "select",
          placeholder: "填报类型",
          key: "activityType",
          type: "base",
          isClearable: false,
          options: []
        },
        {
          formType: "select",
          placeholder: "所属流程",
          key: "processKey",
          type: "base",
          isClearable: false,
          options: []
        },
        {
          formType: "input",
          placeholder: "输入编号/标题/商场名称/处理人等关键词",
          type: "base",
          key: "keyWord",
          isClearable: true,
          canSearch: true
        }
      ],
      searchParams: {},
      classidyLists: [],
      detailId: "",
      thistableHeader: {},
      tableHeader: [],
      loading: false,
      dialogTableVisible: false,
      instId: ""
    };
  },
  methods: {
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.taskId;
      });
    },
    search() {
      this.params = Object.assign(this.params, this.searchParams);
      this.getLists();
    },
    async getLists() {
      this.loading = true;
      this.gettableHeader();
      if (this.searchParams.processKey === undefined) {
        this.params.processKey = this.thistableHeader.flowKey;
      }
      let url = "";
      switch (this.params.classifyCode) {
        case "OP-MM0":
          this.params.instStatus = "end";
          url = "subsidyMarketing/getActivityApplyDoor";
          break;
        default:
          url = "subsidyMarketing/getActivityApplyBases";
          break;
      }
      this.$store.dispatch(url, this.params).then(res => {
        this.loading = false;
        if (res.status === 200 || res.status === true) {
          this.tableData =
            (res.data && res.data.data && res.data.data.rows) ||
            res.data.data ||
            [];
          this.params.total =
            (res.data && res.data.data && res.data.data.total) || 0;
        } else {
          this.tableData = [];
          this.params.total = 0;
        }
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
        let allBelongClassify = userInfo.allBelongClassify;
        if (
          allBelongClassify.length < 1 &&
          !userInfo.authorities.some(
            val =>
              val.authority === "asspAdmin" ||
              val.authority === "asspSysAdmin" ||
              val.authority === "asspGroupAdmin"
          )
        ) {
          this.tableData = [];
        }
        this.$nextTick(() => {
          this.$refs.multipleTable.doLayout();
          // el-table加ref="multipleTable"
        });
      });
    },
    // 获取全部事业部
    getClassify() {
      uc.getLineTreeList().then(res => {
        if (res) {
          this.paramsConfig[0].options = res.map(item => {
            return {
              label: item.belongDepartmentName,
              value: item.belongMarketClassify
            };
          });
        }
      });
    },
    // 获取维护关系
    maintainRelationship(type) {
      var _this = this;
      this.$store
        .dispatch("subsidyMarketing/shopFlowSelectListJson", {})
        .then(res => {
          if (res.status === 200) {
            let classifyList = [];
            if (!type) {
              this.relationshipLists = res.data.value;
              classifyList = res.data.value.map(item => {
                return {
                  value: item.businessOnlineId,
                  label: _this.transLateClassify(item)
                };
              });
              _this.paramsConfig[0].options = reduceFn(classifyList);
              // 按事业部过滤数据权限
              const userInfo = JSON.parse(
                sessionStorage.getItem("currentUser")
              );
              let allBelongClassify = userInfo.allBelongClassify;

              if (
                !userInfo.authorities.some(
                  val =>
                    val.authority === "asspAdmin" ||
                    val.authority === "asspSysAdmin" ||
                    val.authority === "asspGroupAdmin"
                )
              ) {
                // 将欧伯尼事业部转化成木门
                if (allBelongClassify.indexOf("OP-MM0") < 0) {
                  let index = allBelongClassify.findIndex(x => x === "OP-OBN0");
                  if (index > -1) {
                    allBelongClassify.splice(index, 1, "OP-MM0");
                  }
                }
                let classifyLists = _this.paramsConfig[0].options;
                let belonClassify = [];
                allBelongClassify.forEach(item => {
                  belonClassify = [
                    ...classifyLists.filter(val => val.value === item)
                  ].concat(belonClassify);
                });
                _this.paramsConfig[0].options = belonClassify;
              }
              // 默认值
              _this.searchParams.classifyCode =
                _this.paramsConfig[0].options[0].value || "OP-WY0";
            }
            let typeList = [];
            if (type === "type") {
              let relationshipLists = this.relationshipLists.filter(
                item =>
                  item.businessOnlineId === _this.searchParams.classifyCode
              );
              typeList = relationshipLists.map(item => {
                return {
                  value: item.businessType,
                  label: _this.transLateType(item.businessType)
                };
              });
              _this.paramsConfig[1].options = reduceFn(typeList);
              // 默认值
              _this.searchParams.activityType =
                _this.paramsConfig[1].options[0].value || 1;
            }
            let flowList = [];

            if (type === "flow") {
              let relationshipLists = this.relationshipLists.filter(
                item =>
                  item.businessOnlineId === _this.searchParams.classifyCode &&
                  item.businessType === _this.searchParams.activityType
              );
              flowList = relationshipLists.map(item => {
                return {
                  value: item.flowDefKey,
                  label: item.flowDefName
                };
              });
              _this.paramsConfig[2].options = reduceFn(flowList);
              _this.searchParams.processKey =
                _this.paramsConfig[2].options[0].value || "wyggbtsb";
              _this.search();
            }
          }
          // 数组对象去重
          function reduceFn(params) {
            var result = [];
            var obj = {};
            for (var i = 0; i < params.length; i++) {
              if (!obj[params[i].value]) {
                result.push(params[i]);
                obj[params[i].value] = true;
              }
            }
            return result;
          }
        });
    },
    // 导出
    exportData(type) {
      this.loading = true;
      let key = this.searchParams.processKey;
      let list = this.paramsConfig[2].options;
      let excelName = list.find(val => val.value === key).label;
      let param = this.params;
      let exportParam = {
        activityType: param.activityType || 1,
        classifyCode: param.classifyCode,
        processKey: param.processKey,
        businessType: param.businessType,
        keyWord: param.keyWord
      };
      let url = "";
      let excelSuffix = "";
      switch (this.searchParams.classifyCode) {
        case "OP-MM0":
          url = "subsidyMarketing/doorApplyBaseExport";
          excelSuffix = ".xlsx";
          exportParam.instStatus = "end";
          break;
        default:
          url = "subsidyMarketing/applyBaseExport";
          excelSuffix = ".xls";
          break;
      }
      if (type === "simple") {
        url = "subsidyMarketing/importRectificationDeclareSample";
        excelName = "样品列表";
        excelSuffix = ".xlsx";
      }
      this.$store
        .dispatch(url, exportParam)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, excelName + excelSuffix);
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = excelName + excelSuffix;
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
    },
    // 查看
    examine(row, type) {
      this.$router.push("/inst/" + row.instId + "/request");
    },
    update(val) {
      this.searchParams = val;
    },
    // 根据流程拿表头
    gettableHeader() {
      if (
        this.searchParams.processKey === undefined ||
        this.searchParams.processKey === ""
      ) {
        this.thistableHeader = this.tableHeader[0]; //初始化取第一个卫浴促销补贴
      } else {
        this.thistableHeader =
          this.tableHeader.find(
            val => val.flowKey === this.searchParams.processKey
          ) || [];
      }
    },
    materialList(material) {
      let list = null;
      if (material !== "") {
        list = eval(material);
      } else {
        list = [];
      }
      return list;
    },
    opentableDialog(row) {
      this.instId = row.instId;
      this.dialogTableVisible = true;
    }
  },
  created() {
    this.tableHeader = fillIntabelHeaderlists;
    this.maintainRelationship();
  }
};
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.buttonSection {
  margin-top: 10px;
}
.isAll {
  color: #606266;
}
::v-deep {
  .activeTable .el-table .cell > span {
    display: block;
    max-height: 70px;
    overflow-y: auto;
  }
  .el-pagination {
    text-align: right;
  }
}
</style>

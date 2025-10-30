<template>
  <div class="acticity-list">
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
            v-if="hasPermission('detailListExport')"
            type="primary"
            @click="handleExportData"
            >导出</el-button
          >
          <span class="isAll">&nbsp;&nbsp;&nbsp;&nbsp;是否批量操作：</span>
          <el-select v-model="isAll" placeholder="请选择是否批量操作">
            <el-option label="否" :value="false"> </el-option>
            <el-option label="是" :value="true"> </el-option>
          </el-select>
          <span v-if="isAll" class="isAllHint">
            选择同一个流程、节点且当前处理人为当前账号，才能批量审批
          </span>
          <el-button
            v-show="isAll"
            type="primary"
            class="blueButton"
            @click="handleClickAll('agree')"
            >批量通过</el-button
          >
          <el-button
            type="danger"
            @click="handleClickAll('reject')"
            v-show="isAll"
            >批量驳回</el-button
          >
        </div>
      </template>
    </search-area>
    <div class="activeTable">
      <el-table
        :data="tableData"
        border
        ref="multipleTable"
        height="70vh"
        style="width: 100%"
        class="tableSeciton"
        @select="selectList"
        @select-all="selectall"
        @selection-change="handleSelectionChange"
      >
        <el-table-column
          type="selection"
          width="55"
          v-if="isAll"
          fixed
          :selectable="checkSelectable"
        >
        </el-table-column>
        <el-table-column prop="instSubject" label="标题" width="200">
        </el-table-column>
        <el-table-column prop="instId" label="流程编号" width="200">
        </el-table-column>
        <el-table-column label="审核状态" width="200" align="center">
          <template slot-scope="scope">
            <span>{{ scope.row.instStatus | translateStatus }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="orgName" label="申请商场" width="200">
        </el-table-column>
        <el-table-column
          prop="orgNo"
          label="商场组织编码"
          width="200"
          align="center"
        >
        </el-table-column>
        <el-table-column prop="classifyName" label="所属事业部" width="120">
        </el-table-column>
        <el-table-column
          prop="belongClassify"
          label="所属线别"
          width="200"
          align="center"
        >
        </el-table-column>
        <el-table-column prop="nodeNames" label="当前节点" width="200">
        </el-table-column>
        <el-table-column prop="activityName" label="关联活动" width="200">
        </el-table-column>
        <el-table-column
          prop="assigneeName"
          label="当前处理人"
          width="200"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="instCreateTime"
          label="填报提交时间"
          width="200"
          align="center"
        >
        </el-table-column>
        <el-table-column fixed="right" label="操作" width="100" align="center">
          <template slot-scope="scope">
            <el-button
              type="text"
              size="small"
              @click="examine(scope.row, 'view')"
              >{{ scope.row.isDeal ? "处理" : "查看" }}</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        @size-change="search(false)"
        @current-change="search(false)"
        :current-page.sync="params.pageBean.page"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size.sync="params.pageBean.pageSize"
        :total="params.pageBean.total"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import uc from "@/api/uc";
import { getAsspApiParams } from "@/helper";
import deepmerge from "deepmerge";
import subsidyMixin from "./subsidyMixin";
import Permission from "@/mixins/permission";

export default {
  mixins: [subsidyMixin, Permission],
  components: {
    SubsidySelect,
    SearchArea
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
    isAll(val) {
      this.search(false);
    },
    "searchParams.classify_code"(val) {
      if (val) {
        this.detailId = "";
      }
      this.searchParams.activity_type = "";
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.keyWord = "";
      this.maintainRelationship("type");
    },
    "searchParams.activity_type"(val) {
      // if (val) {
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.keyWord = "";
      this.searchParams.inst_create_time = [];
      this.maintainRelationship("flow");
      // }
    },
    "searchParams.process_key"(val) {
      this.paramsConfig[3].options = [];
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.keyWord = "";
      this.searchParams.inst_create_time = [];
      if (val) {
        this.getFlowNodeStatus(val);
      }
    }
  },
  data() {
    return {
      formKey: "yxhdtb",
      tableData: [],
      isAll: false,
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
      },
      selectedList: [],
      relationshipLists: [],
      paramsConfig: [
        {
          formType: "select",
          placeholder: "所属事业部",
          key: "classify_code",
          type: "base",
          defVal: "",
          options: []
        },
        {
          formType: "select",
          placeholder: "填报类型",
          key: "activity_type",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "所属流程",
          key: "process_key",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "当前节点",
          key: "node_id",
          type: "base",
          options: []
        },
        {
          formType: "select",
          placeholder: "状态",
          key: "inst_status",
          type: "base",
          options: [
            {
              label: "运行中",
              value: "running"
            },
            {
              label: "驳回",
              value: ["back", "backToStart"]
            },
            {
              label: "终止",
              value: "manualend"
            },
            {
              label: "结束",
              value: "end"
            }
          ]
        },
        {
          formType: "input",
          placeholder: "输入编号",
          key: "inst_id",
          type: "base",
          query: "inst_id"
        },
        {
          formType: "input",
          placeholder: "输入标题",
          key: "subject",
          type: "base",
          query: "subject,inst_subject"
        },
        {
          formType: "datetimerange",
          startPlaceholder: "提交开始日期",
          endPlaceholder: "提交结束日期",
          key: "inst_create_time",
          type: "base",
          query: "inst_create_time"
        }
      ],
      searchParams: {},
      classidyLists: [],
      statusLists: [],
      detailId: "",
      thisNodName: ""
    };
  },
  methods: {
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.taskId;
      });
    },
    search(pageInit = true) {
      if (pageInit) this.params.pageBean.page = 1;
      this.params.querys = this.searchParams;
      let querys = [];
      let param = this.searchParams;
      // 居家匠人账号申请
      if (
        this.searchParams.process_key == "cdjjjrzhkt" ||
        this.$route.query.processKey == "cdjjjrzhkt" ||
        this.searchParams.classify_code == "OP-JPDQ"
      ) {
        if (this.detailId !== "" && !this.searchParams.classify_code) {
          querys.push(
            getAsspApiParams(
              "activity_id",
              this.detailId,
              "main",
              "EQUAL",
              "AND"
            )
          );
        }
        this.handleParams(param, querys);
        this.params.querys = querys;
        this.getHomeCraftsmanList();
      } else {
        for (const key in param) {
          if (
            param[key] !== "" &&
            param[key] !== null &&
            param[key] !== undefined
          ) {
            // 标题模糊查询
            if (key === "subject") {
              ["subject", "inst_subject"].map(item => {
                querys.push(
                  getAsspApiParams(
                    item,
                    param[key],
                    "searchKeyword",
                    "LIKE",
                    "OR"
                  )
                );
              });
            } else if (
              key === "inst_create_time" &&
              param[key] &&
              param[key].length > 0
            ) {
              querys.push(
                getAsspApiParams(key, param[key], "main", "BETWEEN", "AND")
              );
            } else if (key != "inst_create_time") {
              querys.push(
                getAsspApiParams(key, param[key], "main", "EQUAL", "AND")
              );
            }
          }
        }
        this.params.querys = querys;
        this.getLists();
      }
    },
    handleParams(param, querys) {
      for (const key in param) {
        if (
          param[key] !== "" &&
          param[key] !== null &&
          param[key] !== undefined
        ) {
          if (key === "classify_code") {
            // 所属事业部
            querys.push(
              getAsspApiParams(
                "belong_classify_type",
                param[key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          } else if (key === "process_key") {
            // 所属流程
            querys.push(
              getAsspApiParams(
                "inst.PROC_DEF_KEY_",
                param[key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          } else if (key === "node_id") {
            // 当前节点
            querys.push(
              getAsspApiParams("ta.NODE_IDS_", param[key], "main", "IN", "AND")
            );
          } else if (key === "inst_status") {
            // 状态
            querys.push(
              getAsspApiParams(
                "inst.STATUS_",
                param[key],
                "main",
                "EQUAL",
                "AND"
              )
            );
          } else if (key === "inst_id") {
            // 输入编号
            querys.push(
              getAsspApiParams("inst.ID_", param[key], "main", "LIKE", "AND")
            );
          } else if (key === "subject") {
            // 标题模糊查询
            querys.push(
              getAsspApiParams(
                "inst.SUBJECT_",
                param[key],
                "main",
                "LIKE",
                "AND"
              )
            );
          } else if (key === "activity_type") {
            // 填报类型
            querys.push(
              getAsspApiParams("com.type", param[key], "main", "EQUAL", "AND")
            );
          } else if (key === "inst_create_time" && param[key].length > 0) {
            // 提交时间
            querys.push(
              getAsspApiParams(
                "inst.CREATE_TIME_",
                param[key],
                "main",
                "BETWEEN",
                "AND"
              )
            );
          }
        }
      }
    },
    handleClickAll(status) {
      if (this.selectedList.length < 1) {
        this.$message.error("只能批量处理相同节点的填报，请选择流程和节点！");
        return false;
      }
      let text = "";
      let params = {
        taskIds: this.selectedList,
        actionName: status,
        options: status === "agree" ? "同意" : "不同意"
      };
      if (status === "agree") {
        text = "是否批量通过？";
      } else {
        text = "是否批量驳回？";
      }
      this.$confirm(text, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          sentRequest();
        })
        .catch(() => {});
      let _this = this;
      function sentRequest() {
        _this.$store
          .dispatch("subsidyMarketing/batchComplete", params)
          .then(res => {
            if (res.status === 200) {
              _this.$message.success(`操作成功`);
              this.search(false);
            }
          })
          .catch({});
      }
    },
    getLists() {
      if (this.detailId !== "") {
        this.params.querys.push(
          getAsspApiParams("commonId", this.detailId, "main", "EQUAL", "AND")
        );
      }
      // 如果 this.params.querys 的参数里没有 activity_type ，这设置默认值 activity_type > 0   ---start
      let params = deepmerge({}, this.params);
      if (
        !params.querys.some(item => {
          return item.property === "activity_type";
        })
      ) {
        params.querys.push(
          getAsspApiParams("activity_type", 0, "main", "GREAT", "AND")
        );
      }
      // 如果 this.params.querys 的参数里没有 activity_type ，这设置默认值 activity_type > 0 ---end
      if (
        !params.querys.some(item => {
          return item.property === "classify_code";
        })
      ) {
        const classifyParams = this.paramsConfig[0].options.map(i => i.value);
        params.querys.push(
          getAsspApiParams("classify_code", classifyParams, "main", "IN", "AND")
        );
      }
      const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      let allBelongClassify = userInfo.allBelongClassify;
      let url = this.isAll ? "getDetailListAll" : "getDetailList";
      if (
        allBelongClassify.length > 0 ||
        userInfo.authorities.some(
          val =>
            val.authority === "asspAdmin" ||
            val.authority === "asspSysAdmin" ||
            val.authority === "asspGroupAdmin"
        )
      ) {
        this.$store.dispatch("subsidyMarketing/" + url, params).then(res => {
          if (res.status === 200) {
            this.tableData = res.data.rows;
            this.tableData.map(item => {
              let nameList = [];
              if (item.assigneeName) {
                nameList = nameList.concat(item.assigneeName.split(","));
              }
              if (item.ownerName) {
                nameList = nameList.concat(item.ownerName.split(","));
              }
              if (item.qualfiedNames) {
                nameList = nameList.concat(item.qualfiedNames.split(","));
              }
              item.assigneeName = [...new Set(nameList)].join();
              return item;
            });
            this.params.pageBean.total = res.data.total;
          }
        });
      }
    },
    getHomeCraftsmanList() {
      let params = deepmerge({}, this.params);
      this.$store
        .dispatch("subsidyMarketing/getHomeCraftsmanList", params)
        .then(res => {
          if (res.status === 200) {
            this.tableData = res.data.data.rows;
            this.tableData.map(item => {
              item.orgNo = item.orgCode;
              item.classifyName = item.belongClassifyTypeName;
              item.assigneeName = item.ownerNames;
              return item;
            });
            this.params.pageBean.total = res.data.data.total;
          }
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
    async maintainRelationship(type) {
      var _this = this;
      let res = await this.$store.dispatch(
        "subsidyMarketing/shopFlowSelectListJson",
        {}
      );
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
        }
        // 按事业部过滤数据权限
        const userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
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
        let typeList = [];
        if (type === "type") {
          let relationshipLists = this.relationshipLists.filter(
            item =>
              item.businessOnlineId === _this.searchParams.classify_code &&
              item.businessType != 6
          );
          typeList = relationshipLists.map(item => {
            return {
              value: item.businessType,
              label: _this.transLateType(item.businessType)
            };
          });
          _this.paramsConfig[1].options = reduceFn(typeList);
        }
        let flowList = [];
        if (type === "flow") {
          let relationshipLists = this.relationshipLists.filter(
            item =>
              item.businessOnlineId === _this.searchParams.classify_code &&
              item.businessType === _this.searchParams.activity_type
          );
          flowList = relationshipLists
            .filter(item => item.flowDefKey != "CDCPXSJLTZBLC")
            .map(item => {
              return {
                value: item.flowDefKey,
                label: item.flowDefName
              };
          });
          _this.paramsConfig[2].options = reduceFn(flowList);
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
    },
    handleExportData() {
      if (
        this.searchParams.process_key == "cdjjjrzhkt" ||
        (this.$route.query.processKey && !this.searchParams.classify_code)
      ) {
        this.excelExportHomeCraftsman();
      } else {
        this.exportData();
      }
    },
    // 导出
    exportData() {
      let param = this.searchParams;
      let exportParam = {
        classifyCode: param.classify_code,
        processKey: param.process_key,
        status: param.inst_status,
        businessType: param.business_type,
        commonId: this.detailId
      };
      if (param.activity_type) {
        exportParam.activityType = param.activity_type;
      } else {
        exportParam.activityTypes = "1,2,3";
      }
      this.$store
        .dispatch("subsidyMarketing/excelExport", exportParam)
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "导出列表.xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "导出列表.xlsx";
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
    // 导出明细（居家匠人）
    excelExportHomeCraftsman() {
      let param = this.searchParams;
      let querys = [];
      if (this.detailId !== "") {
        querys.push(
          getAsspApiParams("activity_id", this.detailId, "main", "EQUAL", "AND")
        );
      }
      this.handleParams(param, querys);
      let exportParam = {
        exportFileName: "居家匠人申请明细导出表",
        querys,
        exportSheets: [
          {
            sheetName: "居家匠人申请明细",
            headers: [
              {
                headerName: "标题",
                field: "instSubject"
              },
              {
                headerName: "流程编号",
                field: "instId"
              },
              {
                headerName: "审核状态",
                field: "instStatus",
                format: {
                  type: "DICT",
                  enumFormat: [
                    {
                      value: "运行中",
                      key: "running"
                    },
                    {
                      value: "结束",
                      key: "end"
                    },
                    {
                      value: "驳回",
                      key: "back"
                    },
                    {
                      value: "驳回到发起人",
                      key: "backToStart"
                    },
                    {
                      value: "撤回",
                      key: "revoke"
                    },
                    {
                      value: "撤回到发起人",
                      key: "revokeToStart"
                    },
                    {
                      value: "人工结束",
                      key: "manualend"
                    },
                    {
                      value: "管理员结束",
                      key: "adminmanualend"
                    }
                  ]
                }
              },
              {
                headerName: "申请商场",
                field: "orgName"
              },
              {
                headerName: "商场组织编码",
                field: "orgCode"
              },
              {
                headerName: "所属事业部",
                field: "belongClassifyTypeName"
              },
              {
                headerName: "所属线别",
                field: "belongClassify"
              },
              {
                headerName: "当前节点",
                field: "nodeNames"
              },
              {
                headerName: "关联活动",
                field: "activityName"
              },
              {
                headerName: "当前处理人",
                field: "ownerNames"
              },
              {
                headerName: "填报提交时间",
                field: "instCreateTime",
                format: {
                  type: "TIME",
                  timeFormat: "yyyy-MM-dd HH:mm:ss"
                }
              }
            ]
          }
        ]
      };
      this.$store
        .dispatch("subsidyMarketing/excelExportHomeCraftsman", exportParam)
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(
                res.data,
                "居家匠人申请明细导出列表.xlsx"
              );
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "居家匠人申请明细导出列表.xlsx";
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
    // 审核
    examine(row, type) {
      this.$router.push("/inst/" + row.instId + "/request");
    },
    update(val) {
      this.searchParams = val;
    },
    // 获取当前流程所有的节点和状态
    getFlowNodeStatus(val) {
      let params = {
        defKey: val,
        topDefKey: ""
      };
      this.$store
        .dispatch("subsidyMarketing/getNodeByDefKey", params)
        .then(res => {
          let status = [];
          this.paramsConfig[3].options = res.data.nodes.map(item => {
            return {
              label: item.nodName,
              value: item.nodeId
            };
          });
          this.statusLists = res.data.nodes;
        });
    },
    selectList(val, row) {
      this.thisNodName = row.nodeNames;
      this.tableData.forEach(item => {
        if (item.nodeNames !== row.nodeNames) {
          item.disabel = true;
        }
      });
      if (val.length < 1) {
        this.thisNodName = "";
        this.tableData.forEach(item => {
          delete item.disabel;
        });
      }
    },
    checkSelectable(row) {
      if (this.thisNodName !== "" && row.disabel) {
        return false;
      } else {
        return true;
      }
    },
    selectall(val, row) {
      if (this.thisNodName === "" && this.searchParams.node_id === "") {
        this.$message.error("全选请先选择节点");
        this.$refs.multipleTable.clearSelection();
      }
      if (val.length < 1) {
        this.thisNodName = "";
        this.tableData.forEach(item => {
          delete item.disabel;
        });
      }
    }
  },
  async created() {
    this.detailId =
      this.$route.query.id !== undefined ? this.$route.query.id : "";
    await this.maintainRelationship();
    this.search();
  }
};
</script>
<style lang="scss" scoped>
.tableSeciton {
  margin-top: 10px;
  margin-bottom: 30px;
}
.isAll {
  color: #606266;
}
.isAllHint {
  color: red;
  margin-top: 5px;
}
::v-deep {
  .el-pagination {
    text-align: right;
  }
}
</style>

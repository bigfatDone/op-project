<template>
  <div class="acticity-list" v-loading="loading">
    <div class="buttonSection">
      <search-area
        :params.sync="searchParams"
        :paramsConfig="paramsConfig"
        @handle-search="search"
        :showSearchBtn="true"
        @update:params="update"
        ref="searchArea"
      >
        <template v-slot:button>
          <div class="batch-wrap">
            <span class="isAll">是否批量操作：</span>
            <el-select
              v-model="isAll"
              size="small"
              placeholder="请选择是否批量操作"
            >
              <el-option label="否" :value="false"> </el-option>
              <el-option label="是" :value="true"> </el-option>
            </el-select>
            <div v-if="isAll" class="isAllHint">
              选择同一个流程、节点且当前处理人为当前账号，才能批量审批
            </div>
          </div>
        </template>
      </search-area>
      <div class="buttonSection">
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
        <el-button type="primary" size="small" @click="exportData"
          >批量导出</el-button
        >
      </div>
    </div>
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
        <el-table-column prop="instSubject" label="标题" min-width="350">
        </el-table-column>
        <el-table-column prop="instId" label="流程编号" width="200">
        </el-table-column>
        <!-- <el-table-column label="审核状态" width="200" align="center">
          <template slot-scope="scope">
            <span>{{ scope.row.instStatus | translateStatus }}</span>
          </template>
        </el-table-column> -->
        <el-table-column prop="orgName" label="申请商场" width="200">
        </el-table-column>
        <el-table-column prop="orgNo" label="商场组织编码" width="200">
        </el-table-column>
        <el-table-column prop="classifyName" label="所属事业部" width="200">
        </el-table-column>
        <el-table-column prop="processName" label="所属流程" width="200">
        </el-table-column>
        <el-table-column prop="nodeNames" label="当前节点" width="200">
        </el-table-column>
        <el-table-column prop="activityName" label="填报活动" min-width="300">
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
            <el-button type="text" size="small" @click="examine(scope.row)">{{
              scope.row.isDeal ? "处理" : "查看"
            }}</el-button>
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
  </div>
</template>
<script>
import SubsidySelect from "@/components/subsidy/SubsidySelect";
import SearchArea from "@/components/list/SearchArea.vue";
import uc from "@/api/uc";
import { getAsspApiParams } from "@/helper";
import deepmerge from "deepmerge";
import { BUTIE_TYPE } from "@/helper/constant";

export default {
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
      this.getLists(val);
    },
    "searchParams.classify_code"(val) {
      // if (val) {
      this.detailId = "";
      this.searchParams.activity_type = "";
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.keyWord = "";
      // }
    },
    "searchParams.activity_type"(val) {
      // if (val) {
      this.detailId = "";
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.process_key = "";
      this.searchParams.keyWord = "";
      // }
    },
    "searchParams.process_key"(val) {
      this.detailId = "";
      this.setParamsConfigByKey("node_id", "options", []);
      this.searchParams.inst_status = "";
      this.searchParams.node_id = "";
      this.searchParams.keyWord = "";
      if (val) {
        this.getFlowNodeStatus(val);
      }
    },
    "searchParams.node_id"(val) {
      // if (val) {
      this.detailId = "";
      // }
    },
    "searchParams.inst_status"(val) {
      // if (val) {
      this.detailId = "";
      // }
    }
  },
  // computed: {
  //   isAdmin({ $currentUser }) {
  //     let asspAdmin = $currentUser.hasAuthority("asspAdmin"); // 超级管理员
  //     let asspSysAdmin = $currentUser.hasAuthority("asspSysAdmin"); // 超级管理员
  //     let ASSPSupervisor = $currentUser.hasAuthority("ASSP-supervisor"); // assp 督导专员
  //     let asspGroupAdmin = $currentUser.hasAuthority("asspGroupAdmin"); // 集团管理员
  //     return asspAdmin || asspSysAdmin || ASSPSupervisor || asspGroupAdmin;
  //   },
  //   isMarketAdmin({ $currentUser }) {
  //     let isMarketClassifyManager = $currentUser.hasAuthority(
  //       "marketClassifyManager"
  //     );
  //     let isDepartmentAdmin = $currentUser.hasAuthority("asspDepartmentAdmin");
  //     return isMarketClassifyManager || isMarketClassifyManager;
  //   }
  // },
  data() {
    return {
      loading: false,
      formKey: "yxhdtb",
      tableData: [],
      isAll: false,
      params: {
        pageBean: { page: 1, pageSize: 20, total: 0 },
        querys: []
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
          placeholder: "所属流程",
          key: "process_key",
          type: "base",
          options: [
            {
              value: "ggbtbatb",
              label: "广告补贴备案填报"
            },
            {
              value: "dcrwtb",
              label: "督查任务填报"
            }
          ]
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
              label: "结束",
              value: "end"
            },
            {
              label: "驳回",
              value: "danger"
            },
            {
              label: "驳回到发起人",
              value: "backToStart"
            },
            {
              label: "撤回",
              value: "revoke"
            },
            {
              label: "撤回到发起人",
              value: "revokeToStart"
            },
            {
              label: "人工结束",
              value: "manualend"
            },
            {
              label: "管理员结束",
              value: "adminmanualend"
            }
          ]
        },
        {
          formType: "input",
          placeholder: "输入编号/标题/商场名称/组织编码等关键词",
          type: "base",
          query: "inst_id,subject,inst_subject,org_name,org_no"
          // canSearch: true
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
    setParamsConfigByKey(key, property, params) {
      this.paramsConfig.map(item => {
        if (item.key && item.key === key) {
          item[property] = params;
        }
      });
    },
    handleSelectionChange(lists) {
      this.selectedList = lists.map(item => {
        return item.taskId;
      });
    },
    search(searchParams, reset) {
      this.params.querys = this.searchParams;
      let querys = [];
      let param = this.searchParams;
      if (param.keyWord) {
        let queryList = [
          "inst_id",
          "subject",
          "inst_subject",
          "org_name",
          "org_no"
        ];
        let keyWordVal = param.keyWord;
        queryList.forEach(element => {
          querys.push(
            getAsspApiParams(element, keyWordVal, "queryStr", "LIKE", "OR")
          );
        });
        // delete param.keyWordAttr;
        // delete param.keyWord;
        for (const key in param) {
          if (param[key] !== "" && key !== "keyWord") {
            // 节点状态需要精确查询
            // const operation = key === "inst_status" ? "EQUAL" : "LIKE";
            querys.unshift(
              getAsspApiParams(key, param[key], "main", "EQUAL", "AND")
            );
          }
        }
      } else {
        for (const key in param) {
          if (param[key] !== "") {
            // 节点状态需要精确查询
            // const operation = key === "inst_status" ? "EQUAL" : "LIKE";
            querys.push(
              getAsspApiParams(key, param[key], "main", "EQUAL", "AND")
            );
          }
        }
      }

      this.params.querys = querys;
      if (reset) {
        this.params.pageBean = { page: 1, pageSize: 20, total: 0 };
      }
      this.getLists();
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
              _this.getLists();
            }
          })
          .catch({});
      }
    },
    getLists(status) {
      if (this.detailId !== "") {
        this.params.querys.push(
          getAsspApiParams("commonId", this.detailId, "main", "EQUAL", "AND")
        );
      }
      // 如果 this.params.querys 的参数里没有 activity_type ，这设置默认值 activity_type = 0 备案督察   ---start
      let params = deepmerge({}, this.params);
      if (
        !params.querys.some(item => {
          return item.property === "activity_type";
        })
      ) {
        params.querys.push(
          getAsspApiParams("activity_type", 0, "main", "EQUAL", "AND")
        );
      }
      // 如果 this.params.querys 的参数里没有 activity_type ，这设置默认值 activity_type = 0 备案督察 ---end
      let url = this.isAll ? "getDetailListAll" : "getDetailList";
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
    },
    maintainRelationship() {
      this.$store.dispatch("subsidyMarketing/getClassify", {}).then(res => {
        if (res.status === 200) {
          let options = [];
          res.data.data.map(item => {
            options.push({
              label: item.orgBelongMarketClassifyName,
              value: item.orgBelongMarketClassify
            });
          });
          // isAdmin 返回全部数据
          // isMarketAdmin 返回用户的所属事业部数据 allBelongClassify
          // 其他 空
          // if (this.isAdmin) {
          //   this.setParamsConfigByKey("classify_code", "options", options);
          // } else if (this.isMarketAdmin) {
          //   let { allBelongClassify } = this.$currentUser.currentUser();
          //   options = options.filter(_ => {
          //     return allBelongClassify.includes(_.value);
          //   });
          //   if (options.length === 1) {
          //     // 默认值、
          //     this.searchParams.classify_code = options[0].value;
          //   }
          // } else {
          //   options = [];
          // }
          this.setParamsConfigByKey("classify_code", "options", options);
        }
      });
    },
    transLateClassify(label) {
      switch (label) {
        case "OP-YG0":
          return "集成家居事业部";
        case "OP-WY0":
          return "卫浴营销事业部";
        case "OP-CG0":
          return "厨房事业部";
        case "OP-MM0":
          return "木门事业部";
        default:
          break;
      }
    },
    // 导出
    exportData() {
      let param = this.searchParams;
      let exportParam = {
        activityType: 0,
        classifyCode: param.classify_code,
        processKey: param.process_key,
        status: param.inst_status,
        nodeId: param.node_id,
        businessType: param.business_type,
        commonId: this.detailId
      };
      this.loading = true;
      this.$store
        .dispatch("subsidyMarketing/excelExport", exportParam)
        .then(res => {
          if (res.status === 200) {
            this.loading = false;
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "导出列表.xls");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "客服督导申请明细列表.xls";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        })
        .catch(error => {
          this.loading = false;
          console.error(error);
        });
    },
    // 审核
    examine(row, type) {
      const { instId, taskId } = row;
      let handleType = taskId ? taskId : instId;
      if (!row.isDeal) {
        this.$router.push("/inst/" + instId + "/request");
      } else {
        this.$router.push("/task/" + handleType + "/0");
      }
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
          const options = res.data.nodes.map(item => {
            return {
              label: item.nodName,
              value: item.nodeId
            };
          });
          this.setParamsConfigByKey("node_id", "options", options);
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
  created() {
    this.detailId =
      this.$route.query.id !== undefined ? this.$route.query.id : "";
    this.maintainRelationship(); // 获取营销补贴关系维护，，事业部
    this.getLists();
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
.batch-wrap {
  display: flex;
  align-items: center;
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

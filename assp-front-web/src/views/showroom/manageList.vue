<template>
  <div class="manageList">
    <el-form ref="form" :model="form" :inline="true">
      <el-form-item label="所属事业部">
        <el-select
          v-model="form.orgBelongMarketClassify"
          placeholder="请选择"
          value-key="name"
        >
          <el-option
            v-for="item in classifyList"
            :key="item.name"
            :label="item.name"
            :value="item"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="所属流程">
        <el-select
          v-model="form.processKey"
          placeholder="请选择"
          @change="changeFlowKey"
        >
          <el-option
            v-for="item in flowKeyList"
            :label="item.label"
            :value="item.value"
            :disabled="item.disabled"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="当前节点">
        <el-select
          v-model="form.nodeId"
          placeholder="请选择"
          clearable
          :disabled="isApplyFee"
        >
          <el-option
            v-for="item in nodeList"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="form.instStatus" placeholder="请选择" clearable>
          <el-option
            v-for="item in statusList"
            :label="item.label"
            :value="item.value"
            :disabled="item.disabled"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="申请日期">
        <el-date-picker
          v-model="form.applyTime"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="['00:00:00', '23:59:59']"
        >
        </el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-input
          clearable
          style="width: 300px"
          v-model="form.searchKey"
          placeholder="输入商场名称/流程编号/单据编号/申请人等关键词"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchList">查询</el-button>
        <el-button
          v-if="hasPermission('showroomListExport')"
          type="primary"
          :disabled="!Boolean(tableData.list.length)"
          @click="exportList"
          >导出</el-button
        >
      </el-form-item>
      <el-form-item
        label="是否需要发起费用申请"
        v-if="applyFeeRole && hasPermission('showroomListIsStart')"
      >
        <el-radio-group v-model="isApplyFee" @change="changeIsApplyFee">
          <el-radio :label="false">否</el-radio>
          <el-radio :label="true">是</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <el-table
      ref="tableData"
      :data="tableData.list"
      :height="tableDataHeight()"
      border
    >
      <el-table-column
        v-for="(item, index) in tableKeyList"
        :fixed="item.fixed"
        :key="index"
        :type="item.type"
        :prop="item.prop"
        :label="item.label"
        :width="item.width"
      >
        <template slot-scope="scope">
          <div v-if="item.prop === 'instStatus'">
            {{ statusMap[scope.row[item.prop]] }}
          </div>
          <div v-else-if="item.prop === 'operate'">
            <div
              v-if="
                scope.row.instStatus === 'draft' &&
                  scope.row.instCreaterBy === userInfo.userId &&
                  applyFeeRole
              "
              style="display: inline-block;padding-right: 5px"
            >
              <el-button
                type="text"
                size="small"
                @click="handleFlowApply(scope.row)"
                >发起申请</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleFlowDelete(scope.row)"
                >删除</el-button
              >
            </div>
            <div
              v-else-if="
                otherBtnRole && scope.row.assigneeId === userInfo.userId
              "
              style="display: inline-block;padding-right: 5px"
            >
              <el-button type="text" size="small" @click="handleFlow(scope.row)"
                >处理</el-button
              >
            </div>
            <div v-else style="display: inline-block;padding-right: 5px">
              <el-button
                type="text"
                size="small"
                @click="handleFlowView(scope.row)"
                >查看</el-button
              >
            </div>
            <el-button
              v-if="
                applyFeeRole &&
                  scope.row.instStatus === 'end' &&
                  ['ztcgsqlc', 'zttgsqlc'].includes(scope.row.processKey) &&
                  hasPermission('showroomListStart')
              "
              type="text"
              size="small"
              @click="handleCostFlowApply(scope.row)"
              >发起费用申请</el-button
            >
          </div>
          <div v-else-if="item.prop === 'index'">{{ scope.$index + 1 }}</div>
          <div
            v-else-if="['benefitCost', 'marketBearCost'].includes(item.prop)"
          >
            {{ scope.row[item.prop] ? scope.row[item.prop].toFixed(2) : "" }}
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="tablePagination"
      @size-change="tabSizeChange"
      @current-change="tabCurrentChange"
      :current-page="form.pageBean.page"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size="form.pageBean.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="tableData.total"
    >
    </el-pagination>
  </div>
</template>

<script>
import { mapState } from "vuex";
import allClassifyList from "./allClassifyList.js";
import Permission from "@/mixins/permission.js";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
export default {
  name: "manageList",
  mixins: [Permission],
  data() {
    return {
      form: {
        orgBelongMarketClassify: {},
        classifyList: [],
        processKey: "",
        nodeId: "",
        instStatus: "",
        instStatusList: [],
        applyTime: "",
        applyEndDate: "",
        applyStartDate: "",
        searchKey: "",
        pageBean: {
          page: 1,
          pageSize: 10,
          showTotal: true
        }
      },
      formParams: {},
      exportParams: {},
      isApplyFee: false,
      allClassifyList: [],
      classifyList: [],
      flowKeyList: [
        {
          label: "展厅参观申请单",
          value: "ztcgsqlc",
          disabled: false,
          nodeList: [
            { label: "管理员审核", value: "UserTask2" },
            { label: "直接上级审核", value: "UserTask3" },
            { label: "部门负责人审核", value: "UserTask4" },
            { label: "事业部总经理审核", value: "UserTask5" },
            { label: "展厅管理员审核", value: "UserTask6" }
          ],
          statusList: [
            { label: "驳回", value: "back", type: "danger", disabled: false },
            { label: "结束", value: "end", type: "info", disabled: false },
            {
              label: "运行中",
              value: "running",
              type: "success",
              disabled: false
            },
            {
              label: "人工结束",
              value: "manualend",
              type: "info",
              disabled: false
            },
            {
              label: "驳回发起人",
              value: "revokeToStart",
              type: "warning",
              disabled: false
            }
          ]
        },
        {
          label: "团购使用展厅申请单",
          value: "zttgsqlc",
          disabled: false,
          nodeList: [
            { label: "管理员审核", value: "UserTask2" },
            { label: "直接上级审核", value: "UserTask3" },
            { label: "部门负责人审核", value: "UserTask4" },
            { label: "事业部总经理审核", value: "UserTask5" },
            { label: "展厅管理员审核", value: "UserTask6" }
          ],
          statusList: [
            { label: "驳回", value: "back", type: "danger", disabled: false },
            { label: "结束", value: "end", type: "info", disabled: false },
            {
              label: "运行中",
              value: "running",
              type: "success",
              disabled: false
            },
            {
              label: "人工结束",
              value: "manualend",
              type: "info",
              disabled: false
            },
            {
              label: "驳回发起人",
              value: "revokeToStart",
              type: "warning",
              disabled: false
            }
          ]
        },
        {
          label: "费用申请单",
          value: "ztfysq",
          disabled: false,
          nodeList: [
            { label: "展厅部门负责人", value: "展厅部门负责人" },
            { label: "商场管理员", value: "商场管理员" }
          ],
          statusList: [
            { label: "草稿", value: "draft", type: "info", disabled: false },
            { label: "驳回", value: "back", type: "danger", disabled: false },
            { label: "结束", value: "end", type: "info", disabled: false },
            {
              label: "运行中",
              value: "running",
              type: "success",
              disabled: false
            },
            {
              label: "人工结束",
              value: "manualend",
              type: "info",
              disabled: false
            },
            {
              label: "驳回发起人",
              value: "revokeToStart",
              type: "warning",
              disabled: false
            }
          ]
        }
      ],
      statusMap: {
        draft: "草稿",
        back: "驳回",
        end: "结束",
        running: "运行中",
        manualend: "人工结束",
        revokeToStart: "驳回发起人"
      },
      nodeList: [],
      statusList: [],
      tableData: {
        list: [],
        total: 0
      },
      tableKeyList: [],
      viewTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "50" },
        { prop: "instSubject", label: "标题", width: "200" },
        { prop: "instId", label: "流程编号", width: "180" },
        { prop: "orgBelongClassifyName", label: "申请事业部", width: "100" },
        { prop: "orgName", label: "申请商场", width: "120" },
        { prop: "deptName", label: "申请部门", width: "120" },
        { prop: "lineLevel", label: "申请线别", width: "100" },
        { prop: "applyType", label: "申请类型", width: "100" },
        { prop: "visitNum", label: "参观人数" },
        { prop: "startDate", label: "参观开始时间", width: "140" },
        { prop: "endDate", label: "参观结束时间", width: "140" },
        { prop: "exhibitionHallArea", label: "参观区域" },
        { prop: "nodeNames", label: "当前节点", width: "140" },
        { prop: "assigneeName", label: "当前处理人", width: "100" },
        { prop: "instStatus", label: "状态" },
        { prop: "documentNo", label: "单据编号", width: "160" },
        { prop: "applyDate", label: "申请日期", width: "100" },
        { prop: "operate", label: "操作", width: "140", fixed: "right" }
      ],
      groupTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "50" },
        { prop: "instSubject", label: "标题", width: "200" },
        { prop: "instId", label: "流程编号", width: "180" },
        { prop: "orgBelongClassifyName", label: "申请事业部", width: "100" },
        { prop: "orgName", label: "申请商场", width: "120" },
        { prop: "deptName", label: "申请部门", width: "120" },
        { prop: "lineLevel", label: "申请线别", width: "100" },
        { prop: "applyType", label: "申请类型", width: "120" },
        { prop: "groupBuyNum", label: "团购人数" },
        { prop: "startDate", label: "参观开始时间", width: "140" },
        { prop: "endDate", label: "参观结束时间", width: "140" },
        { prop: "exhibitionHallArea", label: "参观区域" },
        { prop: "nodeNames", label: "当前节点", width: "140" },
        { prop: "assigneeName", label: "当前处理人", width: "100" },
        { prop: "instStatus", label: "状态" },
        { prop: "documentNo", label: "单据编号", width: "160" },
        { prop: "applyDate", label: "申请日期", width: "100" },
        { prop: "operate", label: "操作", width: "140", fixed: "right" }
      ],
      costTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: "50" },
        { prop: "instSubject", label: "标题", width: "200" },
        { prop: "instId", label: "流程编号", width: "180" },
        { prop: "orgBelongClassifyName", label: "申请事业部", width: "100" },
        { prop: "orgName", label: "申请商场", width: "120" },
        { prop: "deptName", label: "申请部门", width: "120" },
        { prop: "applyType", label: "申请类型", width: "100" },
        { prop: "benefitCost", label: "展厅受益费用合计", width: "140" },
        { prop: "goodsLossCost", label: "物品损失费用", width: "140" },
        { prop: "marketBearCost", label: "商场承担费用合计", width: "140" },
        { prop: "nodeNames", label: "当前节点", width: "140" },
        { prop: "assigneeName", label: "当前处理人", width: "140" },
        { prop: "instStatus", label: "状态", width: "100" },
        { prop: "applyDate", label: "申请日期", width: "100" },
        { prop: "documentNo", label: "关联展厅申请单号", width: "160" },
        { prop: "operate", label: "操作", width: "140", fixed: "right" }
      ],
      isEnterCreated: false,
      userInfo: {}
    };
  },
  computed: {
    ...mapState({
      role: state => state.login.currentUser.authorities || {}
    }),
    applyFeeRole() {
      if (
        this.role.some(val => val.authority === "asspAdmin") ||
        this.role.some(val => val.authority === "asspSysAdmin") ||
        this.role.some(val => val.authority === "asspShowroomAdmin")
      ) {
        return true;
      } else {
        return false;
      }
    },
    otherBtnRole() {
      if (
        this.role.some(val => val.authority === "asspAdmin") ||
        this.role.some(val => val.authority === "marketClassifyManager") ||
        this.role.some(val => val.authority === "asspDepartmentAdmin") ||
        this.role.some(val => val.authority === "asspShowroomAdmin") ||
        this.role.some(val => val.authority === "asspSysAdmin")
      ) {
        return true;
      } else {
        return false;
      }
    }
  },
  created() {
    this.isEnterCreated = true;
    this.setDraftStatus();
    this.initData();
    if (sessionStorage.getItem("currentUser")) {
      this.userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
    }
  },
  activated() {
    if (!this.isEnterCreated) this.getListData();
  },
  methods: {
    setDraftStatus() {
      if (!this.applyFeeRole) {
        this.flowKeyList[2].statusList[0].disabled = true;
      }
    },
    tableDataHeight() {
      if (this.$refs.tableData) {
        const topHeight = this.$refs.tableData.$el.offsetTop;
        return `calc(100vh - ${topHeight}px - 60px)`;
      }
    },
    async initData() {
      await this.getClassifyList();
      await this.getListData();
      this.isEnterCreated = false;
    },
    async getUserClassifyList() {
      return new Promise(resolve => {
        this.$http
          .get(
            window.context.portal +
              `/assp/ucenterController/v1/getUserBelongClassify`
          )
          .then(res => {
            if (res.status) {
              this.classifyList = [];
              if (res.data && res.data.data && res.data.data.length) {
                res.data.data.forEach(item => {
                  this.allClassifyList.forEach(it => {
                    if (it.code === item) {
                      this.classifyList.push(it);
                    }
                  });
                });
              }
              let allClassifyList = [];
              this.classifyList.forEach(item => {
                allClassifyList.push(item.code);
              });
              // this.classifyList.unshift({name: "全部", code: allClassifyList.join(",")});
              resolve(true);
            }
          });
      });
    },
    getAllClassifyDic() {
      return new Promise(resolve => {
        let allClassifyList = [{ name: "全部", code: "" }];
        let allClassify = [];
        let { ROOT_market_classify, getTreeDictData } = useDictData([
          "ROOT_market_classify"
        ]);
        getTreeDictData("ROOT_market_classify").then(res => {
          console.log(ROOT_market_classify);
          ROOT_market_classify.value.forEach(item => {
            allClassify.push(item.value);
          });
          allClassifyList[0].code = allClassify.join(",");
          this.allClassifyList = allClassifyList;
          ROOT_market_classify.value.forEach(item => {
            allClassifyList.push({ name: item.label, code: item.value });
          });
          resolve(true);
        });
      });
    },
    async getClassifyList() {
      await this.getAllClassifyDic();
      // 超级管理员、集团管理员、运维管理员、展厅管理员权限
      if (
        this.role.some(val => val.authority === "asspAdmin") ||
        this.role.some(val => val.authority === "asspGroupAdmin") ||
        this.role.some(val => val.authority === "asspSysAdmin") ||
        this.role.some(val => val.authority === "asspShowroomAdmin")
      ) {
        this.classifyList = this.allClassifyList;
      } else if (
        this.role.some(val => val.authority === "asspDepartmentAdmin") ||
        this.role.some(val => val.authority === "marketClassifyManager")
      ) {
        await this.getUserClassifyList();
      }
      this.classifyList = allClassifyList.formatClassifyList(this.classifyList);
      if (this.classifyList.length) {
        this.form.orgBelongMarketClassify = this.classifyList[0];
      }
      this.form.processKey = this.flowKeyList[0].value;
      this.nodeList = this.flowKeyList[0].nodeList;
      this.statusList = this.flowKeyList[0].statusList;
      this.changeTableKeyList(this.form.processKey);
    },
    changeFlowKey(item) {
      let currentFlowKey = this.flowKeyList.filter(x => x.value === item);
      if (currentFlowKey.length) {
        this.nodeList = currentFlowKey[0].nodeList;
        this.statusList = currentFlowKey[0].statusList;
      }
      this.form.nodeId = "";
      this.form.instStatus = "";
    },
    changeTableKeyList(flowKey) {
      if (flowKey === "ztcgsqlc") {
        this.tableKeyList = this.viewTableKeyList;
      } else if (flowKey === "zttgsqlc") {
        this.tableKeyList = this.groupTableKeyList;
      } else {
        this.tableKeyList = this.costTableKeyList;
      }
    },
    changeIsApplyFee(item) {
      if (item) {
        this.resetFormParams();
        this.flowKeyList[2].disabled = true;
        this.form.processKey = "ztcgsqlc";
        this.changeStatusDisabled(true);
        this.changeFlowKey(this.form.processKey);
        this.changeTableKeyList(this.form.processKey);
        this.form.instStatus = "end";
        this.form.pageBean.page = 1;
        this.getListData();
      } else {
        this.resetFormParams();
        this.flowKeyList[2].disabled = false;
        this.form.processKey = "ztcgsqlc";
        this.changeStatusDisabled(false);
        this.changeFlowKey(this.form.processKey);
        this.changeTableKeyList(this.form.processKey);
        this.form.pageBean.page = 1;
        this.getListData();
      }
    },
    resetFormParams() {
      for (let key in this.form) {
        if (key !== "pageBean") {
          this.form[key] = "";
        }
      }
      if (this.classifyList.length) {
        this.form.orgBelongMarketClassify = this.classifyList[0];
      }
    },
    changeStatusDisabled(status) {
      if (status) {
        this.flowKeyList.forEach(item => {
          if (["ztcgsqlc", "zttgsqlc"].includes(item.value)) {
            item.statusList.forEach(it => {
              if (it.value !== "end") {
                it.disabled = true;
              }
            });
          }
        });
      } else {
        this.flowKeyList.forEach(item => {
          item.statusList.forEach(it => {
            it.disabled = false;
          });
        });
      }
    },
    getFormParams() {
      if (this.form.applyTime) {
        this.form.applyStartDate = this.form.applyTime[0];
        this.form.applyEndDate = this.form.applyTime[1];
      } else {
        this.form.applyStartDate = "";
        this.form.applyEndDate = "";
      }
      this.form.classifyList = [];
      if (
        this.form.orgBelongMarketClassify.code &&
        this.form.orgBelongMarketClassify.code.includes(",")
      ) {
        this.form.classifyList = this.form.orgBelongMarketClassify.code.split(
          ","
        );
      } else if (this.form.orgBelongMarketClassify.code) {
        this.form.classifyList.push(this.form.orgBelongMarketClassify.code);
      } else {
        this.form.classifyList = [];
      }
      this.formParams = Object.assign({}, this.form);
      const instStatus = this.formParams.instStatus;
      this.formParams.instStatusList = [];
      if (instStatus) {
        this.formParams.instStatusList.push(instStatus);
      } else {
        this.flowKeyList.forEach(item => {
          if (item.value === this.formParams.processKey) {
            item.statusList.forEach(it => {
              if (!it.disabled) {
                this.formParams.instStatusList.push(it.value);
              }
            });
          }
        });
      }
      delete this.formParams.orgBelongMarketClassify;
    },
    getListData() {
      this.changeTableKeyList(this.form.processKey);
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.getFormParams();
      if (!this.formParams.classifyList.length) {
        loading.close();
        return;
      }
      this.$store
        .dispatch("showroom/actionManageList", this.formParams)
        .then(res => {
          loading.close();
          if (res.status === 200) {
            this.tableData.list = res.data.data.rows;
            this.tableData.total = res.data.data.total;
            this.$nextTick(() => {
              this.$refs.tableData.doLayout();
            });
          }
        });
    },
    tabCurrentChange(val) {
      this.form.pageBean.page = val;
      this.getListData();
    },
    tabSizeChange(val) {
      this.form.pageBean.page = 1;
      this.form.pageBean.pageSize = val;
      this.getListData();
    },
    searchList() {
      this.form.pageBean.page = 1;
      this.getListData();
    },
    exportList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const ajaxNameMap = {
        ztcgsqlc: "excelExportViewApply",
        zttgsqlc: "excelExportGroupApply",
        ztfysq: "excelExportCostApply"
      };
      this.$store
        .dispatch("showroom/actionShowroom", {
          data: this.formParams,
          ajaxName: ajaxNameMap[this.form.processKey]
        })
        .then(res => {
          loading.close();
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "展厅管理-导出列表.xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "展厅管理-导出列表.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        });
    },
    handleFlowApply(row) {
      this.$router.push(
        "/start/" + row.processId + "/" + row.instId + "?name=changeSent"
      );
    },
    handleFlowDelete(row) {
      this.$confirm("是否删除?", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      })
        .then(() => {
          this.$http
            .remove(
              "${bpmRunTime}/runtime/instance/v1/removeDraftById?ids=" +
                row.instId
            )
            .then(res => {
              if (res.data.state) {
                this.getListData();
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
    handleFlow(row) {
      this.$router.push("/task/" + row.taskId + "/0");
    },
    handleFlowView(row) {
      this.$router.push("/inst/" + row.instId + "/request");
    },
    getFlowId() {
      return new Promise((resolve, reject) => {
        let querys = [
          {
            property: "defKey",
            value: "ztfysq",
            group: "main",
            operation: "LIKE",
            relation: "AND"
          },
          {
            property: "is_main_",
            value: "Y",
            group: "main",
            operation: "LIKE",
            relation: "AND"
          }
        ];
        let data = {
          pageBean: { page: 1, pageSize: 10, total: 0 },
          querys
        };
        this.$store.dispatch("oftenFlow/getFlowId", data).then(res => {
          if (res.status === 200) {
            if (res.data && res.data.rows && res.data.rows.length) {
              resolve(res.data.rows[0].defId);
            } else {
              this.$message("当前流程还未配置，请联系管理员！");
              reject(false);
            }
          }
        });
      });
    },
    handleCostFlowApply(row) {
      sessionStorage.removeItem("flowQueryOb");
      if (!row.orgBelongMarketClassify) {
        this.$message("当前流程未配置申请事业部，不能发起费用申请！");
        return;
      }
      if (!row.orgId) {
        this.$message("当前流程未配置商场，不能发起费用申请！");
        return;
      }
      let queryOb = {};
      queryOb["applicantName"] = row.applicantName;
      queryOb["applyType"] = row.applyType;
      queryOb["orgName"] = row.orgName;
      queryOb["orgId"] = row.orgId;
      queryOb["orgNo"] = row.orgNo;
      queryOb["deptName"] = row.deptName;
      queryOb["lineLevel"] = row.lineLevel;
      queryOb["marketLevel"] = row.marketLevel;
      queryOb["classifyName"] = row.orgBelongClassifyName;
      queryOb["classifyCode"] = row.orgBelongMarketClassify;
      queryOb["businessInstId"] = row.instId;
      queryOb["documentNo"] = row.documentNo;
      queryOb["applyDate"] = `${row.applyDate} 00:00:00`;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      this.getFlowId(row).then(res => {
        this.$router.push({
          path: "/agentStart/" + res + "/0?name=changeSent"
        });
      });
    }
  }
};
</script>

<style scoped>
.tablePagination {
  text-align: right;
}
</style>

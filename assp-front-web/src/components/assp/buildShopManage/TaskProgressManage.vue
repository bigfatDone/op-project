<template>
  <div class="statisticsList">
    <el-form ref="form" :model="formParams" :inline="true">
      <el-form-item label="所属事业部">
        <BSClassifySelector
          ref="djRelation"
          v-model="businessOnlineId"
          :updateClassify="updateClassify"
          :type="isMyTaskManage ? 1 : 0"
          :isGetAll="isMyTaskManage ? 1 : 0"
        />
      </el-form-item>
      <el-form-item label="项目模板">
        <el-select
          v-model="formParams.templateIdList"
          placeholder="全部项目模板"
          @change="getProjectFlowNodeList"
          multiple
          clearable
        >
          <el-option
            v-for="item in projectTemplateList"
            :label="item.name"
            :value="item.id"
            :key="item.id"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="项目流">
        <el-select
          v-model="formParams.flowNameList"
          placeholder="全部项目流"
          multiple
          clearable
          @change="getNodeList"
        >
          <el-option
            v-for="item in projectFlowNodeList"
            :label="item.label"
            :value="item.label"
            :key="item.label"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="节点">
        <el-select
          v-model="formParams.nodeCodeList"
          placeholder="全部节点"
          multiple
          clearable
        >
          <el-option
            v-for="item in nodeList"
            :label="item.name"
            :value="item.code"
            :key="item.code"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          v-model="formParams.taskStatus"
          placeholder="全部状态"
          multiple
          clearable
        >
          <el-option
            v-for="item in statusList"
            :label="item.label"
            :value="item.key"
            :key="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="逾期">
        <el-select v-model="formParams.overdue" placeholder="全部" clearable>
          <el-option
            v-for="item in overdueList"
            :label="item.label"
            :value="item.key"
            :key="item.key"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="所属项目流状态">
        <ht-select
          v-model="formParams.instanceStatusList"
          placeholder="全部"
          :options="allProjectStatus"
          multiple
          clearable
        />
      </el-form-item>
      <el-form-item label="任务到达日期">
        <el-date-picker
          v-model="formParams.arriveDt"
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
          style="width: 250px"
          v-model="formParams.projectKeyWord"
          placeholder="请输入项目编号/项目标题名称搜索"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          clearable
          style="width: 250px"
          v-model="formParams.flowKeyWord"
          placeholder="请输入项目流名称/节点名称搜索"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          clearable
          style="width: 250px"
          v-model="formParams.taskKeyWord"
          placeholder="请输入任务编号/任务责任人搜索"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          clearable
          style="width: 250px"
          v-model="formParams.taskName"
          placeholder="请输入任务名称模糊搜索"
        ></el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchList">查询</el-button>
        <el-button
          v-if="hasPermission(`${$route.name}Export`)"
          type="primary"
          :disabled="!Boolean(tableData.list.length)"
          @click="exportList"
          >导出</el-button
        >
        <el-tooltip
          placement="top"
          v-if="
            !isTaskProgressManage &&
              !isMyTaskManage &&
              hasPermission(`${$route.name}BatchModify`)
          "
        >
          <div slot="content">
            <el-button
              type="text"
              size="small"
              @click="handleFlow('executor', multipleSelection, 'inside')"
              >集团人员</el-button
            >
            <el-button
              type="text"
              size="small"
              @click="handleFlow('executor', multipleSelection, 'market')"
              >商场人员</el-button
            >
          </div>
          <el-button
            type="primary"
            :disabled="!multipleSelection || multipleSelection.length < 2"
            >批量修改任务责任人</el-button
          >
        </el-tooltip>
      </el-form-item>
    </el-form>
    <el-table
      ref="tableData"
      :data="tableData.list"
      :height="tableDataHeight()"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50"> </el-table-column>
      <el-table-column type="index" label="序号" width="50"> </el-table-column>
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
          <div v-if="item.type === 'name'">
            <el-link type="primary" @click="toTaskDetail(scope.row)"
              >{{ scope.row[item.prop] }}
            </el-link>
          </div>
          <div v-else-if="item.type === 'time'">
            {{ scope.row[item.prop] | dateformat("yyyy-MM-dd HH:mm:ss") }}
          </div>
          <div v-else-if="item.prop === 'instanceStatus'">
            {{ projectStatus[scope.row[item.prop]] || scope.row[item.prop] }}
          </div>
          <div v-else-if="item.type === 'operate'">
            <div v-if="isTaskProgressManage || isMyTaskManage">
              <el-button
                v-if="getHandleAuth(scope.row)"
                type="text"
                size="small"
                @click="handleFlow('handle', scope.row)"
                >处理</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleFlow('view', scope.row)"
                >详情</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleFlow('project', scope.row)"
                >查看项目进度</el-button
              >
            </div>
            <div v-else>
              <el-button
                v-if="getHandleAuth(scope.row)"
                type="text"
                size="small"
                @click="handleFlow('taskOrderHandle', scope.row)"
                >处理</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="handleFlow('view', scope.row)"
                >详情</el-button
              >
              <el-button
                v-if="
                  scope.row.status === '已处理' &&
                    hasPermission(`${$route.name}Modify`)
                "
                type="text"
                size="small"
                @click="handleFlow('revise', scope.row)"
                >修改</el-button
              >
              <el-tooltip
                placement="top"
                v-if="
                  scope.row.status !== '已处理' &&
                    hasPermission(`${$route.name}Change`)
                "
              >
                <div slot="content">
                  <el-button
                    type="text"
                    size="small"
                    @click="handleFlow('executor', [scope.row], 'inside')"
                    >集团人员</el-button
                  >
                  <el-button
                    type="text"
                    size="small"
                    @click="handleFlow('executor', [scope.row], 'market')"
                    >商场人员</el-button
                  >
                </div>
                <el-button type="text" size="small">更改执行人</el-button>
              </el-tooltip>
              <el-button
                type="text"
                size="small"
                @click="handleFlow('record', scope.row)"
                >操作记录</el-button
              >
            </div>
          </div>
          <div v-else>{{ scope.row[item.prop] }}</div>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      class="tablePagination"
      @size-change="tabSizeChange"
      @current-change="tabCurrentChange"
      :current-page="formParams.pageNo"
      :page-sizes="[10, 20, 50, 100, 200, 300]"
      :page-size="formParams.pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="tableData.total"
    >
    </el-pagination>
    <el-dialog
      title="更改任务执行人"
      :visible.sync="modifyTaskOwnerDialog"
      width="800px"
      appendToBody
      :before-close="closeModify"
      close-on-click-modal
    >
      <el-form
        :model="modifyparam"
        :rules="modifyparamRules"
        ref="modifyForm"
        label-width="100px"
        class="demo-ruleForm"
      >
        <el-form-item label="执行人" prop="userName">
          <OpUserSelector
            v-if="modifyPersonType === 'inside'"
            :appendToBody="true"
            v-model="modifyparam.userName"
            :config="{ id: 'modifyparam.userId' }"
            v-form
          ></OpUserSelector>
          <EipMarketUserSelector
            v-else
            @onMarketDjsConfirm="onMarketDjsConfirm"
          ></EipMarketUserSelector>
        </el-form-item>
        <el-form-item label="通知方式" prop="messageType">
          <el-radio-group v-model="modifyparam.messageType">
            <el-radio label="inner">站内消息</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="通知内容" prop="cause">
          <el-input type="textarea" v-model="modifyparam.cause"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitModify()">确定</el-button>
          <el-button @click="closeModify">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog
      title="操作记录"
      :visible.sync="queryLogDialog"
      appendToBody
      close-on-click-modal
    >
      <el-table :data="queryLogTableData.list" border>
        <el-table-column
          v-for="(item, index) in queryLogTableKeyList"
          :fixed="item.fixed"
          :key="index"
          :type="item.type"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
        >
          <template slot-scope="scope">
            <div v-if="item.type === 'index'">{{ scope.$index + 1 }}</div>
            <div v-else-if="item.type === 'time'">
              {{ scope.row[item.prop] | dateformat("yyyy-MM-dd HH:mm:ss") }}
            </div>
            <div v-else>{{ scope.row[item.prop] }}</div>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        class="tablePagination"
        @size-change="queryLogTabSizeChange"
        @current-change="queryLogTabCurrentChange"
        :current-page="queryLogParams.pageNo"
        :page-sizes="[10, 20, 50, 100, 200, 300]"
        :page-size="queryLogParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="queryLogTableData.total"
      >
      </el-pagination>
    </el-dialog>
  </div>
</template>

<script>
import EipMarketUserSelector from "@/components/eipControl/selector/EipMarketUserSelector.vue";
import BSClassifySelector from "./Components/BSClassifySelector.vue";
import moment from "moment";
import { Base64 } from "js-base64";
import Permission from "@/mixins/permission.js";
export default {
  name: "statisticsList",
  mixins: [Permission],
  components: {
    EipMarketUserSelector,
    BSClassifySelector
  },
  data() {
    return {
      curClassifys: [],
      historyClassifys: [],
      orgClassify: [],
      userType: "",
      businessOnlineId: "",
      allBelongMarketClassifyList: [],
      formParams: {
        pageNo: 1,
        pageSize: 20,
        overdue: "",
        instanceStatusList: "",
        belongMarketClassifyList: [],
        templateIdList: [],
        flowNameList: [],
        nodeCodeList: [],
        taskStatus: [],
        arriveDt: "",
        projectKeyWord: "",
        flowKeyWord: "",
        taskName: "",
        taskKeyWord: "",
        userId: ""
      },
      multipleSelection: [],
      projectTemplateList: [],
      projectFlowNodeList: [],
      nodeList: [],
      statusList: [
        { label: "未到达", key: "NOT_ARRIVED" },
        { label: "已处理", key: "COMPLETED" },
        { label: "未处理", key: "TO_DO" }
      ],
      myStatusList: [
        { label: "已处理", key: "COMPLETED" },
        { label: "未处理", key: "TO_DO" }
      ],
      overdueList: [
        { label: "是", key: 1 },
        { label: "否", key: 0 }
      ],
      tableData: {
        list: [],
        total: 0
      },
      tableKeyList: [
        { prop: "instanceTitle", label: "项目标题", width: "200" },
        { prop: "name", label: "任务名称", width: "140", type: "name" },
        {
          prop: "projectTaskProcessBizName",
          label: "任务责任人",
          width: "140"
        },
        { prop: "completedUserName", label: "任务处理人", width: "140" },
        { prop: "status", label: "状态", width: "100" },
        { prop: "instanceStatus", label: "所属项目流状态", width: "100" },
        { prop: "arriveDt", label: "任务到达时间", width: "160", type: "time" },
        {
          prop: "finishDt",
          label: "任务预计完成时间",
          width: "160",
          type: "time"
        },
        {
          prop: "actualFinishDt",
          label: "任务实际完成时间",
          width: "160",
          type: "time"
        },
        {
          prop: "spendDays",
          label: "任务预计花费时间(天)",
          width: "160"
        },
        {
          prop: "actualSpendDays",
          label: "任务实际花费时间(天)",
          width: "160"
        },
        { prop: "overdueStr", label: "任务是否逾期", width: "120" },
        {
          prop: "overdueDays",
          label: "任务逾期时间(天)",
          width: "160"
        },
        { prop: "id", label: "任务编号", width: "180" },
        { prop: "flowName", label: "所属项目流", width: "160" },
        { prop: "nodeName", label: "所属项目节点", width: "160" },
        { prop: "instanceNumber", label: "项目编号", width: "190" },
        { prop: "belongMarketClassifyName", label: "所属事业部", width: "160" },
        { prop: "orgNo", label: "商场组织编码", width: "140" },
        { prop: "orgBelongClassifyName", label: "线别", width: "100" },
        { prop: "shopName", label: "店面名称", width: "140" },
        { prop: "shopNo", label: "门店编码", width: "160" },
        {
          prop: "operate",
          label: "操作",
          width: "180",
          fixed: "right",
          type: "operate"
        }
      ],
      modifyTaskOwnerDialog: false,
      modifyPersonType: "",
      modifyparam: {
        taskId: "",
        user: "",
        users: "",
        userId: "",
        userName: "",
        messageType: "inner",
        cause: ""
      },
      modifyparamRules: {
        userName: [
          { required: true, message: "请选择执行人", trigger: "change" }
        ],
        messageType: [
          { required: true, message: "请选择通知方式", trigger: "change" }
        ],
        cause: [
          { required: true, message: "请输入通知内容", trigger: "change" }
        ]
      },
      queryLogParams: {
        businessId: "",
        pageNo: 1,
        pageSize: 10
      },
      queryLogDialog: false,
      queryLogTableData: {
        list: [],
        total: 0
      },
      projectStatus: {
        RUNNING: "进行中",
        PAUSE: "暂停",
        TERMINATED: "终止",
        ENDED: "完结"
      },
      queryLogTableKeyList: [
        { prop: "index", label: "序号", type: "index", width: 50 },
        { prop: "creator", label: "操作人" },
        { prop: "createDt", label: "操作时间" }
      ]
    };
  },
  computed: {
    userInfo() {
      let userInfo = {};
      if (sessionStorage.getItem("currentUser")) {
        userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      }
      return userInfo;
    },
    allProjectStatus() {
      let allList = [];
      for (var key in this.projectStatus) {
        allList.push({ key: key, value: this.projectStatus[key] });
      }
      return allList;
    },
    isTaskProgressManage() {
      return this.$route.name === "TaskProgressManage";
    },
    isMyTaskManage() {
      return this.$route.name === "MyTaskManage";
    },
    isTaskOrderManage() {
      return this.$route.name === "TaskOrderManage";
    }
  },
  watch: {
    businessOnlineId(nval, old) {
      this.initData(nval);
    }
  },
  created() {
    if (this.$route.name === "MyTaskManage") {
      this.statusList = this.myStatusList;
    }
  },
  methods: {
    initData(nval) {
      if (!this.allBelongMarketClassifyList.length) return;
      this.formParams.belongMarketClassifyList = [];
      if (nval || this.businessOnlineId) {
        this.formParams.belongMarketClassifyList.push(
          nval || this.businessOnlineId
        );
      }
      this.formParams.templateIdList = [];
      this.projectTemplateList = [];
      this.formParams.flowNameList = [];
      this.projectFlowNodeList = [];
      this.formParams.nodeCodeList = [];
      this.nodeList = [];
      this.formParams.taskStatus = [];
      this.formParams.arriveDt = "";
      this.formParams.arriveDt = [
        moment(
          new Date(new Date().toLocaleDateString()).getTime() -
            365 * 24 * 60 * 60 * 1000
        ).format("YYYY-MM-DD HH:mm:ss"),
        moment(
          new Date(new Date().toLocaleDateString()).getTime() +
            24 * 60 * 60 * 1000 -
            1
        ).format("YYYY-MM-DD HH:mm:ss")
      ];
      this.formParams.projectKeyWord = "";
      this.formParams.flowKeyWord = "";
      this.formParams.taskName = "";
      this.formParams.taskKeyWord = "";
      this.formParams.overdue = "";
      this.formParams.instanceStatusList = "";
      if (this.$route.query.projectId) {
        this.formParams.projectKeyWord = this.$route.query.projectId;
      }
      if (this.formParams.belongMarketClassifyList.length === 1)
        this.getProjectTemplate();
      this.getListData();
    },
    hasPower() {
      if (!this.curClassifys || !this.curClassifys.length) {
        this.$message.warning("您没有此菜单的数据权限！");
        return false;
      }
      return true;
    },
    onMarketDjsConfirm(data) {
      let userIdArr = data.map(item => {
        return item.id;
      });
      let userNameArr = data.map(item => {
        return item.name;
      });
      this.modifyparam.user = userIdArr.join(",");
      this.modifyparam.userId = userIdArr.join(",");
      this.modifyparam.userName = userNameArr.join(",");
    },
    getHandleAuth(data) {
      let handleAuth = false;
      const projectTaskProcessBizIdList =
        data.projectTaskProcessBizId && data.projectTaskProcessBizId.split(",");
      // 1、任务单管理：主流：未处理、非暂停终止，支流：未处理、非终止
      // 2、其他：有责任人且主流：未处理、非暂停终止，支流：未处理、非终止
      // 整合：未处理 && （任务单管理 || ！任务单管理 && 有责任人） && （主流非暂停终止 || 支流非终止&&主流非暂停终止）
      let option1 = data.status === "未处理";
      let option2 =
        this.isTaskOrderManage ||
        (!this.isTaskOrderManage &&
          projectTaskProcessBizIdList &&
          projectTaskProcessBizIdList.includes(this.userInfo.userId));
      let option3 =
        (data.projectFlowType === "MAINSTREAM" &&
          !["PAUSE", "TERMINATED"].includes(data.instanceStatus)) ||
        (data.projectFlowType === "TRIBUTARY" &&
          !["TERMINATED"].includes(data.flowStatus) &&
          !["PAUSE", "TERMINATED"].includes(data.instanceStatus));
      if (option1 && option2 && option3) {
        handleAuth = true;
      }
      return handleAuth;
    },
    submitModify() {
      this.$refs.modifyForm.validate(valid => {
        if (valid) {
          this.ajaxModify();
        } else {
          return false;
        }
      });
    },
    ajaxModify() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      const ajaxParams = Object.assign({}, this.modifyparam);
      ajaxParams.users = [];
      ajaxParams.userId = ajaxParams.userId.split(",");
      ajaxParams.userName = ajaxParams.userName.split(",");
      ajaxParams.userId.forEach(item => {
        ajaxParams.users.push({ userId: item });
      });
      ajaxParams.userName.forEach((item, index) => {
        ajaxParams.users[index].userName = item;
      });
      ajaxParams.operationType = "MODIFY_TASK_OWNER";
      delete ajaxParams.userId;
      delete ajaxParams.userName;
      delete ajaxParams.user;
      this.$http
        .post("${ssms}/projectTask/modifyTaskOwner", ajaxParams)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.$message.success("更改成功!");
            this.closeModify();
            this.getListData();
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    closeModify() {
      this.$refs.modifyForm.resetFields();
      this.modifyTaskOwnerDialog = false;
    },
    getNodeList(projectFlow) {
      console.log(projectFlow);
      this.formParams.nodeCodeList = [];
      this.nodeList = [];
      let hasChoNode = [];
      this.projectFlowNodeList.forEach(item => {
        if (projectFlow.indexOf(item.label) != -1) {
          item[item.label].forEach(obj => {
            if (hasChoNode.indexOf(obj.code) == -1) {
              hasChoNode.push(obj.code);
              this.nodeList.push(obj);
            }
          });
        }
      });
      this.nodeList.sortList("code");
    },
    getProjectFlowNodeList(projectTemplateId) {
      this.formParams.flowNameList = [];
      this.projectFlowNodeList = [];
      this.formParams.nodeCodeList = [];
      this.nodeList = [];
      if (!projectTemplateId || !projectTemplateId.length) return;
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .get("${ssms}/projectFlowNode/getByProjectTemplateId", {
          projectTemplateIds: projectTemplateId.join(",")
        })
        .then(result => {
          const res = result.data;
          if (res.status) {
            res.data.forEach(item => {
              this.projectFlowNodeList = this.projectFlowNodeList
                .concat(item.mainstream)
                .concat(item.tributary);
            });
            this.projectFlowNodeList.forEach(item => {
              for (let key in item) {
                item.key = {
                  projectFlowName: key,
                  arr: item[key]
                };
                item.label = key;
              }
            });
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    updateClassify(data, orgClassify, userType, isGetData) {
      if (data && data.length) {
        var historyClassifys = [];
        data.forEach(item => {
          if (item.id) historyClassifys.push(item.orgBelongMarketClassify);
        });
        this.historyClassifys = historyClassifys;
      }
      let belongMarketClassifyList = [];
      if (data.length) {
        data.forEach(item => {
          belongMarketClassifyList.push(item.orgBelongMarketClassify);
        });
      }
      this.curClassifys = data;
      this.orgClassify = orgClassify;
      this.userType = userType;
      this.allBelongMarketClassifyList = belongMarketClassifyList;
      if (isGetData) this.initData();
    },
    getProjectTemplate() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post("${ssms}/projectTemplate/selectProjectTemplate", {
          belongMarketClassify: this.formParams.belongMarketClassifyList[0],
          versionType: "MASTER",
          draft: "NEGATIVE"
        })
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.projectTemplateList = res.data;
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    tableDataHeight() {
      if (this.$refs.tableData) {
        const topHeight = this.$refs.tableData.$el.offsetTop;
        return `calc(100vh - ${topHeight}px - 60px)`;
      }
    },
    getListData() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post("${ssms}/projectTask/queryProjectTask", this.getQuerys())
        .then(result => {
          const res = result.data;
          if (res.status) {
            const data = res.data.records;
            this.tableData.list = data;
            this.tableData.total = res.data.total || 0;
          } else {
            this.tableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    getQuerys(isExport) {
      if (this.$route.name === "MyTaskManage") {
        this.formParams.userId = this.userInfo.userId;
      }
      var formParams = JSON.parse(JSON.stringify(this.formParams));
      let businessOnlineId = formParams.belongMarketClassifyList[0] || "";
      if (
        businessOnlineId &&
        this.historyClassifys.length &&
        this.historyClassifys.indexOf(businessOnlineId) != -1
      ) {
        formParams.belongMarketClassifyHistory = businessOnlineId;
      }
      formParams.instanceStatusList = formParams.instanceStatusList
        ? formParams.instanceStatusList.split(",")
        : [];
      if (!this.formParams.taskStatus || !this.formParams.taskStatus.length) {
        formParams.taskStatus = [];
        this.statusList.forEach(item => {
          formParams.taskStatus.push(item.key);
        });
      }
      if (!formParams.arriveDt) {
        formParams.arriveDt = null;
      }
      if (this.userType == "asspDepartmentAdmin") {
        formParams.orgBelongClassifyId = this.orgClassify;
      }
      if (isExport) {
        delete formParams.pageNo;
        delete formParams.pageSize;
      }
      return formParams;
    },
    tabCurrentChange(val) {
      this.formParams.pageNo = val;
      this.getListData();
    },
    tabSizeChange(val) {
      this.formParams.pageNo = 1;
      this.formParams.pageSize = val;
      this.getListData();
    },
    searchList() {
      this.formParams.pageNo = 1;
      this.getListData();
    },
    exportList() {
      if (!this.hasPower()) return;
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post(
          "${ssms}/projectTask/exportProjectTask",
          this.getQuerys(1),
          "blob"
        )
        .then(res => {
          if (res.status === 200) {
            //兼容IE11
            if (window.navigator.msSaveBlob) {
              window.navigator.msSaveBlob(res.data, "任务导出列表.xlsx");
            } else {
              const eleLink = document.createElement("a");
              eleLink.download = "任务导出列表.xlsx";
              eleLink.style.display = "none";
              eleLink.href = URL.createObjectURL(res.data);
              document.body.appendChild(eleLink);
              eleLink.click();
              document.body.removeChild(eleLink);
            }
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    handleFlow(type, row, personType) {
      let routerName = "BSTaskDetailView"; // 详情
      let queryId = row.id;
      let dataId = row.projectInstanceId;
      if (row.projectFlowType === "TRIBUTARY") {
        dataId = row.projectFlowId;
      }
      let routerLocation = `/${routerName}/${queryId}`;
      if (type === "view") {
        routerLocation = `/${routerName}/${queryId}/${dataId}`;
      } else if (type === "handle") {
        // 处理
        routerName = "BSTaskDetailHandle";
        routerLocation = `/${routerName}/${queryId}/${dataId}`;
      } else if (type === "project") {
        // 项目进度
        queryId = row.instanceNumber;
        if (this.$route.name === "TaskProgressManage") {
          routerName = "BSProjectManage";
        } else {
          routerName = "MyProjectManage";
        }
      } else if (type === "revise") {
        // 管理员修改
        routerName = "BSTaskDetailRevise";
        routerLocation = `/${routerName}/${queryId}/${dataId}`;
      } else if (type === "taskOrderHandle") {
        // 任务单处理
        routerName = "BSTaskDetailTaskOrderHandle";
        routerLocation = `/${routerName}/${queryId}/${dataId}`;
      } else if (type === "executor") {
        // 更改执行人
        if (!row || !row.length) {
          this.$message.warning("请选中任务单");
          return;
        }
        if (row.length == 1) {
          this.modifyparam.taskId = row[0].id;
        } else {
          let flag = false,
            firstName = row[0].name,
            taskIds = [];
          row.find(item => {
            if (item.name != firstName || item.status == "已处理") {
              flag = true;
            } else {
              taskIds.push(item.id);
            }
            return flag;
          });
          if (flag) {
            this.$message.warning(
              "任务名称相同且未处理、未到达才能批量修改任务责任人"
            );
            return;
          }
          this.modifyparam.taskId = taskIds.join(",");
        }
        this.modifyparam.cause = "更改任务执行人";
        this.modifyTaskOwnerDialog = true;
        this.modifyPersonType = personType;
        return;
      } else if (type === "record") {
        // 操作记录
        this.queryLogParams.businessId = row.id;
        this.queryLogDialog = true;
        this.getQueryLogList();
        return;
      }
      if (type === "project") {
        this.$router.push({
          name: routerName,
          query: {
            projectId: queryId
          }
        });
      } else {
        this.$router.push(routerLocation);
      }
    },
    toTaskDetail(data) {
      const isHandle = this.getHandleAuth(data);
      if (isHandle) {
        let type = "handle";
        if (this.isTaskOrderManage) {
          type = "taskOrderHandle";
        }
        this.handleFlow(type, data);
      } else {
        this.handleFlow("view", data);
      }
    },
    getQueryLogList() {
      const loading = this.$loading({
        lock: true,
        text: "加载中...",
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
      this.$http
        .post("${ssms}/ProjectOperationLog/queryLog", this.queryLogParams)
        .then(result => {
          const res = result.data;
          if (res.status) {
            const data = res.data.records;
            this.queryLogTableData.list = data;
            this.queryLogTableData.total = res.data.total || 0;
          } else {
            this.queryLogTableData.list = [];
          }
        })
        .finally(() => {
          loading.close();
        });
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    queryLogTabSizeChange(val) {
      this.queryLogParams.pageNo = val;
      this.getQueryLogList();
    },
    queryLogTabCurrentChange(val) {
      this.queryLogParams.pageNo = 1;
      this.queryLogParams.pageSize = val;
      this.getQueryLogList();
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        ![
          "BSTaskDetailView",
          "BSTaskDetailHandle",
          "BSTaskDetailRevise"
        ].includes(from.name)
      ) {
        vm.initData();
      } else if (
        ["BSTaskDetailHandle", "BSTaskDetailRevise"].includes(from.name)
      ) {
        if (vm.allBelongMarketClassifyList.length) {
          vm.getListData();
        }
      }
    });
  }
};
</script>

<style scoped>
.tablePagination {
  text-align: right;
}
</style>

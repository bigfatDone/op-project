<template>
  <el-dialog
    v-form
    :show-close="false"
    :visible.sync="datatemplateEditVisible"
    class="dt-edit__dialog"
    fullscreen
    appendToBody
  >
    <template slot="title">
      <div class="title_warp">
        <el-page-header @back="handleClose" :content="title"></el-page-header>
        <el-button
          class="check_btn"
          @click="handleTemplateDataSave"
          type="primary"
          size="small"
          icon="el-icon-check"
          >保存</el-button
        >
      </div>
    </template>
    <div class="main_contant" :style="`height:${tabHeight}px`">
      <div style="margin: 20px 0">
        <el-button icon="el-icon-plus" type="text" @click="addNode"
          >创建节点</el-button
        >
      </div>
      <div style="padding-right: 30px">
        <el-table :data="nodeList" :row-class-name="tableRowClassName">
          <el-table-column
            type="index"
            label="序号"
            width="50"
            align="center"
          />
          <el-table-column prop="name" label="节点名称" align="center">
            <template v-slot="{ row, $index }">
              <el-input
                v-if="$index"
                class="bagcolor"
                v-model="row.name"
                readonly
                placeholder="未输入节点标题"
              />
              <span v-else>{{ row.name }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="estimatedDurationDays"
            label="节点时长（天）"
            align="center"
          >
            <template v-slot="{ row, $index }">
              <el-input
                v-if="$index"
                class="alignCenter bagcolor"
                v-model="row.estimatedDurationDays"
                placeholder="0"
                readonly
              />
            </template>
          </el-table-column>
          <el-table-column label="" align="center">
            <template v-slot="{ row, $index }">
              {{
                $index == 0 ? `T=${isEditMain ? "项目" : "支流"}创建时间` : ""
              }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150px" align="center">
            <template v-slot="{ row, $index }">
              <el-button
                v-if="$index || !isEditMain"
                type="text"
                @click="editNode(row, $index)"
                >编辑
              </el-button>
              <el-button
                v-if="$index"
                class="overDate"
                type="text"
                @click="deleNode(row, $index)"
                >删除
              </el-button>
            </template>
          </el-table-column>
          <el-table-column type="expand">
            <template v-slot="{ row, $index }">
              <TaskWarp
                v-if="$index"
                :key="`TaskWarp${$index}`"
                v-model="row.task"
                :index="$index"
                @editTask="editTaskDetail"
                @deleTask="deleTaskDetail"
                :isEditMain="isEditMain"
                :hasChoData="editType == 'task' ? taskData : null"
                :changeCompletedDays="changeCompletedDays"
              >
              </TaskWarp>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div style="padding: 40px 30px 0 0">
        <el-form ref="flowForm" :model="flowData" :rules="flowRules">
          <el-form-item
            prop="name"
            label-width="120px"
            :label="isEditMain ? '主流名称' : '支流名称'"
          >
            <el-input size="small" v-model="flowData.name"></el-input>
          </el-form-item>
          <el-form-item label="内容描述" label-width="120px">
            <el-input
              v-model="flowData.description"
              type="textarea"
              :maxlength="1000"
              :rows="5"
              show-word-limit
            ></el-input>
          </el-form-item>
        </el-form>
      </div>
    </div>
    <div class="side_contant">
      <el-tabs v-model="editType" key="nodeTab" type="card">
        <el-tab-pane label="节点设置" name="node" v-if="editType == 'node'">
          <div class="tabPaneWarp" :style="`max-height:${tabHeight1}px`">
            <el-form ref="nodeForm" :model="nodeData" :rules="nodeRules">
              <el-form-item prop="code" label="节点编码">
                <ht-input
                  @focus="editNodeCode"
                  v-model="nodeData.code"
                  class="ht"
                  placeholder="从节点编码库选择一个节点编码"
                  readonly
                ></ht-input>
              </el-form-item>
              <el-form-item prop="name" label="节点标题">
                <ht-input
                  v-model="nodeData.name"
                  class="ht"
                  placeholder="请输入节点标题"
                  autocomplete="off"
                ></ht-input>
              </el-form-item>
              <el-form-item label="节点开始计时">
                <div class="ht startBtn">上一节点结束</div>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        <el-tab-pane
          label="任务设置"
          name="task"
          v-else-if="editType == 'task'"
        >
          <div class="tabPaneWarp" :style="`max-height:${tabHeight1}px`">
            <el-form ref="taskForm" :model="taskData" :rules="taskRules">
              <el-form-item prop="name" label="任务名称">
                <ht-input
                  v-model="taskData.name"
                  class="ht"
                  placeholder="请输入任务名称"
                  autocomplete="off"
                ></ht-input>
              </el-form-item>
              <el-form-item
                label="任务标签（勾选该任务页面需显示的字段标签组）"
                prop="taskLableName"
              >
                <ht-input
                  @focus="editTaskCode"
                  v-model="taskData.taskLableName"
                  class="ht"
                  placeholder="从任务标签里选择一个任务标签"
                  readonly
                ></ht-input>
              </el-form-item>
              <el-form-item prop="estimatedDurationDays" label="任务时长">
                <el-input
                  size="small"
                  v-model="taskData.estimatedDurationDays"
                  class="ht"
                  placeholder="请输入任务时长"
                  autocomplete="off"
                  @blur="changeCompletedDays"
                >
                  <template slot="append">天</template>
                </el-input>
              </el-form-item>
              <el-form-item prop="UrgeAdvanceDays" label="催办提醒（提前天数）">
                <ht-input
                  v-model="taskData.UrgeAdvanceDays"
                  class="ht"
                  placeholder="请输入提前催办的天数，0为不催办"
                  autocomplete="off"
                >
                  <template slot="append">天</template>
                </ht-input>
              </el-form-item>
              <el-form-item required>
                <template v-slot:label>
                  <span>任务责任人</span>&nbsp;&nbsp;
                  <el-button @click="addTaskProcessBiz" type="primary"
                    >添加</el-button
                  >
                </template>
                <el-row
                  v-for="(item, index) in taskData.projectTaskProcessBiz"
                  :key="index"
                  :gutter="16"
                >
                  <el-col :span="8">
                    <el-form-item>
                      <ht-select
                        class="ht3"
                        v-model="item.type"
                        :options="BSTaskProcessor"
                        validate="required"
                        @change="changeTaskType(index)"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item>
                      <HtSelectDic
                        v-if="item.type == 'ROLE'"
                        class="ht2"
                        :key="index + 'selectorKey1'"
                        v-model="item.id"
                        defaultDicKey="BSTaskProcessorFRole"
                        :dickey="'BSTaskProcessorFRole_' + classify"
                        :getChange="true"
                        :callBackData="{ index }"
                        @change="changeTaskProcess"
                      />
                      <HtSelectDic
                        v-if="item.type == 'SET'"
                        class="ht2"
                        v-model="item.id"
                        :dickey="'BSTaskProcessorFSet_' + classify"
                        :key="index + 'selectorKey4'"
                        :getChange="true"
                        :callBackData="{ index }"
                        @change="changeTaskProcess"
                      />
                      <op-user-selector
                        class="ht2"
                        v-else-if="item.type == 'USER'"
                        :appendToBody="true"
                        v-model="item.name"
                        checked-status-key="id"
                        :config="{
                          id: 'taskData.projectTaskProcessBiz[' + index + '].id'
                        }"
                        :key="index + 'selectorKey2'"
                      />
                      <eipPostSelector
                        class="ht2"
                        v-else-if="item.type == 'POST'"
                        :appendToBody="true"
                        v-model="item.name"
                        :config="{
                          id: 'taskData.projectTaskProcessBiz[' + index + '].id'
                        }"
                        :key="index + 'selectorKey3'"
                      />
                      <HtSelectDic
                        v-else-if="item.type == 'DJFLOW'"
                        class="ht2"
                        :key="index + 'selectorKey0'"
                        v-model="item.id"
                        defaultDicKey="BSTaskProcessorFDJ"
                        :dickey="'BSTaskProcessorFDJ_' + classify"
                        :getChange="true"
                        :callBackData="{ index }"
                        @change="changeTaskProcess"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col
                    :span="4"
                    style="padding-top: 8px"
                    v-if="
                      taskData.projectTaskProcessBiz &&
                      taskData.projectTaskProcessBiz.length > 1
                    "
                  >
                    <el-button type="text" @click="deleTaskProcessBiz(index)">
                      删除
                    </el-button>
                  </el-col>
                </el-row>
              </el-form-item>
              <el-form-item v-if="isEditMain" prop="completedDays">
                <template slot="label"
                  >应完成时间
                  <span style="color: #aaa; font-size: 12px"
                    >(用于项目超期时提前预警,T=项目创建时间)</span
                  >
                </template>
                T+ &nbsp;&nbsp;<ht-input
                  v-model="taskData.completedDays"
                  class="ht1"
                  placeholder="请输入数值"
                  autocomplete="off"
                >
                  <template slot="append">天</template>
                </ht-input>
              </el-form-item>
              <el-form-item label="任务描述">
                <ht-input
                  v-model="taskData.description"
                  class="ht"
                  placeholder="请输入任务描述"
                  type="textarea"
                  :maxlength="200"
                  :rows="5"
                  show-word-limit
                ></ht-input>
              </el-form-item>
              <el-form-item label="任务下单操作">
                <el-radio v-model="taskData.orderEnable" label="NEGATIVE"
                  >否</el-radio
                >
                <el-radio v-model="taskData.orderEnable" label="POSITIVE"
                  >是</el-radio
                >
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        <el-tab-pane
          label="支流设置"
          name="start"
          v-else-if="editType == 'start' && !isEditMain"
        >
          <el-form>
            <el-form-item
              required
              label="支流开始启动(选择哪个主流任务结束启动该支流)"
            >
              <ht-select
                class="ht"
                v-model="startTaskCode"
                :options="mainFlowTasks"
                validate="required"
                :props="{ key: 'taskCode', value: 'taskName' }"
                @change="changeStartTask()"
                filterable
              />
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </div>
    <NodeDicDialog ref="nodeDic" />
    <TaskDicDialog ref="taskDic" :classify="classify" />
  </el-dialog>
  <!-- 编辑数据报表  结束-->
</template>
<script>
import utils from "@/utils.js";
const eipUserSelector = () =>
  import("@/components/eipControl/selector/EipUserSelector.vue");
const eipPostSelector = () =>
  import("@/components/eipControl/selector/EipPostSelector.vue");
import TaskWarp from "./TaskWarp.vue";
import NodeDicDialog from "./NodeDicDialog.vue";
import TaskDicDialog from "./TaskDicDialog.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";

export default {
  components: {
    eipUserSelector,
    eipPostSelector,
    TaskWarp,
    NodeDicDialog,
    TaskDicDialog,
    HtSelectDic
  },
  props: {
    classify: String,
    updateData: Function
  },
  data() {
    return {
      datatemplateEditVisible: false,
      choIndex: -1,
      type: 0,
      title: "新增主流",
      editType: "",
      BSTaskProcessor: [],
      oriClassify: "",
      mainFlowTasks: [],
      startTaskCode: "",
      taskData: {
        name: "",
        estimatedDurationDays: null, //预计时长
        postponeDays: null, //延期时长
        UrgeAdvanceDays: null, //催办时长
        completedDays: null, //任务完成时长
        taskLableAppId: "",
        taskLableId: "",
        taskLableCode: "",
        taskLableName: "",
        projectTaskProcessBiz: [
          {
            type: "",
            id: "",
            name: ""
          }
        ],
        projectFlowNodeId: "",
        projectFlowId: "",
        projectInstanceId: "",
        sortGroupNo: "",
        description: "",
        orderEnable: "NEGATIVE"
      },
      nodeData: {
        sortGroupNo: 0,
        name: "",
        estimatedDurationDays: null,
        description: "",
        code: ""
      },
      flowRules: {
        name: [{ required: true, message: "必填", trigger: "blur" }]
      },
      nodeRules: {
        code: [{ required: true, message: "必填", trigger: "change" }],
        name: [{ required: true, message: "必填", trigger: "blur" }]
      },
      taskRules: {
        name: [{ required: true, message: "必填", trigger: "blur" }],
        taskLableName: [{ required: true, message: "必填", trigger: "change" }],
        completedDays: [{ required: true, message: "必填", trigger: "blur" }],
        UrgeAdvanceDays: [{ required: true, message: "必填", trigger: "blur" }],
        estimatedDurationDays: [
          { required: true, message: "必填", trigger: "blur" }
        ]
      },
      flowData: { name: "", description: "", totalDuration: null },
      nodeList: [],
      totalDuration: 0
    };
  },
  watch: {
    "taskData.estimatedDurationDays": function (nval, oval) {
      var reg = /^(0|(^[1-9]{1}\d*))(\.\d?)?$/;
      if (nval && (!reg.test(nval) || parseFloat(nval) >= 1000)) {
        this.taskData.estimatedDurationDays = oval;
      } else {
        if (
          parseFloat(this.taskData.UrgeAdvanceDays || 0) >= parseFloat(nval)
        ) {
          this.taskData.UrgeAdvanceDays = 0;
        }
      }
    },
    "taskData.UrgeAdvanceDays": function (nval, oval) {
      var reg = /^(0|(^[1-9]{1}\d*))(\.\d?)?$/;
      if (
        (nval && !reg.test(nval)) ||
        parseFloat(nval) >= parseFloat(this.taskData.estimatedDurationDays || 0)
      ) {
        this.taskData.UrgeAdvanceDays = oval;
      }
    },
    "taskData.completedDays": function (nval, oval) {
      var reg = /^(0|(^[1-9]{1}\d*))(\.\d?)?$/;
      if (nval && (!reg.test(nval) || parseFloat(nval) >= 1000)) {
        this.taskData.completedDays = oval;
      }
    },
    "taskData.projectTaskProcessBiz": {
      handler(nval, oval) {
        nval.forEach((item, index) => {
          if (!item.name) this.taskData.projectTaskProcessBiz[index].id = "";
        });
      },
      deep: true
    }
  },
  computed: {
    tabHeight: function () {
      return document.documentElement.clientHeight - 56;
    },
    tabHeight1: function () {
      return document.documentElement.clientHeight - 170;
    },
    isEditMain: function () {
      return this.type == 1 || this.type == 3;
    }
  },
  methods: {
    openPage(type, data, index, mainFlowTasks) {
      this.setBSTaskProcessor();
      this.type = type;
      this.editType = "";
      this.choIndex = -1;
      if (type == 2 || type == 4) {
        this.mainFlowTasks = mainFlowTasks;
        if (!data.startNodeCode) data.startNodeCode = "MF100";
        if (data.startTaskCode == null || data.startTaskCode == undefined)
          data.startTaskCode = "";
        this.startTaskCode = data.startTaskCode
          ? `${data.startNodeCode}-${data.startTaskCode}`
          : data.startNodeCode;
      }
      if (type > 2) {
        this.flowData = utils.deepClone(data);
        if (type == 4) {
          this.choIndex = index;
          this.title = "编辑支流";
        } else {
          this.title = "编辑主流";
        }
      } else {
        this.flowData = data;
        this.title = type == 2 ? "新增支流" : "新增主流";
      }
      this.nodeList = this.formatFlowConfig(this.flowData.nodes);
      this.datatemplateEditVisible = true;
    },
    addTaskProcessBiz() {
      this.taskData.projectTaskProcessBiz.push({
        type: "",
        id: "",
        name: ""
      });
    },
    deleTaskProcessBiz(index) {
      this.taskData.projectTaskProcessBiz.splice(index, 1);
    },
    setBSTaskProcessor() {
      if (this.oriClassify == this.classify) return;
      this.oriClassify = this.classify;
      var BSTaskProcessor = [
        { key: "DJFLOW", value: "按点将流程" },
        { key: "ROLE", value: "按角色" },
        { key: "POST", value: "按岗位" },
        { key: "USER", value: "按工号" }
      ];
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        var attr = "BSTaskProcessorFSet_" + this.classify;
        if (res[attr]) {
          BSTaskProcessor.push({ key: "SET", value: "按配置" });
        }
        this.BSTaskProcessor = BSTaskProcessor;
      });
    },
    formatFlowConfig(list) {
      if (this.type == 2 || this.type == 4) {
        var item = this.mainFlowTasks.find(obj => {
          return obj.taskCode == this.startTaskCode;
        });
        const djItem = {
          sortGroupNo: 0,
          name: item ? item.taskName : "MF100点将",
          estimatedDurationDays: null,
          description: "",
          code: item ? item.taskCode : "MF100",
          task: null
        };
        list.splice(0, 0, djItem);
      }
      var that = this;
      if (list && list.length) {
        list.forEach((obj, ind) => {
          if (obj.task && obj.task.length) {
            obj.task = that.formatTask(obj.task);
          }
        });
      }
      return list;
    },
    formatTask(list) {
      var newList = [];
      var sortGroupNo = -1;
      list.forEach((item, index) => {
        item.key = "label" + index;
        if (item.sortGroupNo == sortGroupNo) {
          newList[newList.length - 1].labels.push(item);
        } else {
          sortGroupNo = item.sortGroupNo;
          newList.push({
            key: "group" + sortGroupNo,
            labels: [item]
          });
        }
      });
      return newList;
    },
    formatFlowConfig1(list) {
      if (this.type == 2 || this.type == 4) list.splice(0, 1);
      this.totalDuration = 0;
      var that = this;
      if (list && list.length) {
        list.forEach((obj, ind) => {
          obj.sortGroupNo = ind;
          if (obj.task && obj.task.length) {
            obj.task = that.formatTask1(obj.task);
          }
          if (obj.estimatedDurationDays)
            that.totalDuration += parseFloat(obj.estimatedDurationDays);
        });
      }
      return list;
    },
    formatTask1(list) {
      var newList = [],
        that = this;
      list.forEach((item, index) => {
        if (item.labels && item.labels.length) {
          item.labels.forEach((obj, ind) => {
            obj.sortGroupNo = index;
            newList.push(obj);
          });
        }
      });
      return newList;
    },
    handleClose() {
      this.datatemplateEditVisible = false;
    },
    handleTemplateDataSave() {
      this.$refs.flowForm.validate(valid => {
        if (valid) {
          this.templateDataSave();
        } else {
          this.$message.warning(
            this.isEditMain ? "请填写主流名称" : "请填写支流名称"
          );
          return false;
        }
      });
    },
    templateDataSave() {
      this.flowData.nodes = this.formatFlowConfig1(
        utils.deepClone(this.nodeList)
      );
      this.flowData.totalDuration = this.totalDuration;
      this.updateData(this.type, utils.deepClone(this.flowData), this.choIndex);

      // 如果是新增，保存成功后直接返回
      if (this.type <= 2) {
        this.$message.success("新增成功");
      } else {
        this.$message.success("保存成功");
      }
      this.handleClose();
    },
    addNode() {
      var hasChoNode = this.nodeList.map(item => {
        return item.code;
      });
      var that = this;
      this.$refs.nodeDic.openPage(
        this.type,
        null,
        function (data) {
          data.forEach((item, index) => {
            that.nodeList.push({
              sortGroupNo: index,
              name: item.value + item.label,
              estimatedDurationDays: null,
              description: "",
              code: item.value,
              task: []
            });
          });
        },
        hasChoNode
      );
    },
    tableRowClassName({ row, rowIndex }) {
      let className = rowIndex ? "" : "noExpend";
      if (this.editType == "node" && this.nodeData == row)
        className += " hasChoRow";
      return className;
    },
    validateNodeTask(callBack) {
      // if (callBack) {
      //   //为测试方便，可删除
      //   callBack();
      //   return;
      // }
      if (this.editType == "node" || this.editType == "task") {
        var form = "taskForm",
          text = "任务";
        if (this.editType == "node") {
          form = "nodeForm";
          text = "分支";
        }
        this.$refs[form].validate(valid => {
          if (valid) {
            if (form == "taskForm") {
              const projectTaskProcessBiz = this.taskData.projectTaskProcessBiz;
              if (!projectTaskProcessBiz || !projectTaskProcessBiz.length) {
                this.$message.warning("请先编辑完成任务责任人");
                return false;
              }
              let bizList = [];
              for (let i = 0; i < projectTaskProcessBiz.length; i++) {
                if (
                  !projectTaskProcessBiz[i].type ||
                  !projectTaskProcessBiz[i].id
                ) {
                  this.$message.warning("请先编辑完成任务责任人");
                  return false;
                }
                let bizItem =
                  projectTaskProcessBiz[i].type +
                  "_" +
                  projectTaskProcessBiz[i].id;
                if (bizList.indexOf(bizItem) != -1) {
                  this.$message.warning("任务责任人不能重复");
                  return false;
                }
                bizList.push(bizItem);
              }
            }
            callBack();
          } else {
            this.$message.warning("请先编辑完成当前" + text);
            return false;
          }
        });
      } else {
        callBack();
      }
    },
    editNode(data, index) {
      this.validateNodeTask(() => {
        if (!index) {
          this.editType = "start";
          return;
        }
        this.editType = "node";
        this.nodeData = data;
      });
    },
    deleNode(data, index) {
      this.$confirm(`是否要删除${data.name}?`, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        if (this.editType == "node" && data == this.nodeData) {
          this.editType == "";
        }
        this.nodeList.splice(index, 1);
        this.changeCompletedDays();
        this.$message.success("删除成功!");
      });
    },
    editTaskDetail(data) {
      this.validateNodeTask(() => {
        this.editType = "task";
        this.taskData = data;
      });
    },
    deleTaskDetail(data) {
      if (this.editType == "task" && this.taskData == data) {
        this.editType = "";
      }
    },
    editNodeCode() {
      var hasChoNode = [];
      this.nodeList.forEach(item => {
        if (this.nodeData.code != item.code) {
          hasChoNode.push(item.code);
        }
      });
      this.$refs.nodeDic.openPage(
        this.type,
        this.nodeData,
        this.setNodeCode,
        hasChoNode
      );
    },
    setNodeCode(data) {
      if (data && data[0]) {
        this.nodeData.code = data[0].value;
        this.nodeData.name = data[0].value + data[0].label;
      }
    },
    editTaskCode() {
      this.$refs.taskDic.openPage(this.type, this.taskData, this.setTaskCode);
    },
    setTaskCode(data) {
      if (data && data[0]) {
        this.taskData.taskLableAppId = data[0].appId;
        this.taskData.taskLableId = data[0].id;
        this.taskData.taskLableCode = data[0].statusCode;
        this.taskData.taskLableName = data[0].statusName;
      }
    },
    changeTaskType(index) {
      this.taskData.projectTaskProcessBiz[index].id = "";
      this.taskData.projectTaskProcessBiz[index].name = "";
    },
    changeStartTask() {
      var codes = this.startTaskCode.split("-");
      this.flowData.startNodeCode = codes[0];
      this.flowData.startTaskCode = codes[1] || "";
      var choItem = this.mainFlowTasks.find(obj => {
        return obj.taskCode == this.startTaskCode;
      });
      this.nodeList[0].name = choItem.taskName;
      this.nodeList[0].code = choItem.taskTask;
    },
    changeTaskProcess(data, callBackData) {
      this.taskData.projectTaskProcessBiz[callBackData.index].name = data.name;
    },
    changeCompletedDays(type) {
      if (type == 1 && this.editType == "task") this.editType = "";
      var nodeList = this.nodeList;
      var completedDays = 0;
      nodeList.forEach(item => {
        var estimatedDurationDays = 0;
        if (item.task && item.task.length) {
          item.task.forEach(obj => {
            if (obj.labels && obj.labels.length) {
              var curLabelsTotal = 0;
              obj.labels.forEach(tar => {
                var curEsDays = parseFloat(tar.estimatedDurationDays || 0);
                if (
                  !tar.estimatedDurationDays &&
                  tar.estimatedDurationDays != 0
                )
                  return;
                var completedDays1 =
                  curEsDays + estimatedDurationDays + completedDays;
                if (
                  !tar.completedDays ||
                  tar.completedDays == tar.completedDays1
                ) {
                  tar.completedDays = completedDays1;
                } else {
                  tar.completedDays =
                    completedDays1 +
                    parseFloat(tar.completedDays || 0) -
                    (tar.completedDays1 || 0);
                }
                tar.completedDays1 = completedDays1;
                if (curEsDays > curLabelsTotal) curLabelsTotal = curEsDays;
              });
              estimatedDurationDays += curLabelsTotal;
            }
          });
        }
        completedDays += estimatedDurationDays;
        item.estimatedDurationDays = estimatedDurationDays;
      });
      this.nodeList = nodeList;
      // if (!this.taskData.completedDays && this.taskData.estimatedDurationDays) {
      //   this.taskData.completedDays =
      //     parseFloat(this.taskData.estimatedDurationDays) +
      //     (this.taskData.breforeDuration || 0);
      // }
    }
  }
};
</script>
<style lang="stylus" scoped>
>>> .is-fullscreen > .el-dialog__header {
  background-color: #fff !important;
}

>>> .is-fullscreen > .el-dialog__body {
  position: relative;
  box-sizing: border-box;
  padding: 0 440px 0 0 !important;
  background-color: #f8f8f8;
}

>>> .el-tabs__content {
  padding-left: 10px;

  .tabPaneWarp {
    overflow: auto;
  }

  .el-form-item__label {
    width: 340px;
    float: none;
    text-align: left;
  }

  .el-form-item__content {
    margin-left: 0 !important;
  }
}

.dialog_warp {
  width: 100%;
  height: 100%;
  background-color: #f8f8f8;
}

.title_warp {
  position: relative;
  padding: 5px 10px;
  background: #fff;

  .check_btn {
    position: absolute;
    top: 0;
    right: 15px;
  }
}

.main_contant {
  box-sizing: border-box;
  width: 100%;
  padding-left: 30px;
  background-color: #fff;
  overflow: auto;
}

.side_contant {
  position: absolute;
  right: 20px;
  top: 20px;
  width: 385px;
  min-height: 500px;
  padding: 15px 0 15px 15px;
  background-color: #fff;

  >>> .el-form-item {
    margin-bottom: 10px;
  }
}

.ht {
  width: 340px;
}

.ht1 {
  display: inline-block;
  width: 306px;
}

.ht2 {
  display: inline-block !important;
  width: 160px;
}

.ht3 {
  display: inline-block !important;
  width: 120px;
}

.startBtn {
  height: 36px;
  line-height: 36px;
  border: 1px solid #e5e5e5;
  border-radius: 5px;
  background: #eee;
  text-align: center;
}

.alignCenter {
  >>> .el-input__inner {
    text-align: center !important;
  }
}

.bagcolor {
  >>> .el-input__inner {
    background-color: #f5f5f5;
  }
}

>>> .hasChoRow {
  background-color: oldlace;
}

>>> .noExpend .el-table__expand-icon {
  display: none;
}
</style>

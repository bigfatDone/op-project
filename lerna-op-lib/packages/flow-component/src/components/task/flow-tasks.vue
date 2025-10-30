<template>
  <div class="flow-tasks-list">
    <div>
      <el-tabs v-model="activeName" @tab-click="handleTabClick">
        <el-tab-pane label="待办任务" name="todo"></el-tab-pane>
        <el-tab-pane label="传阅任务" name="toread"></el-tab-pane>
        <el-tab-pane label="任务移交" name="tasktransfer"></el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="activeName == 'todo' || activeName == 'toread'">
      <el-form :model="params" ref="ruleForm">
        <el-row :gutter="10">
          <el-col :span="8">
            <el-form-item>
              <el-date-picker
                placeholder="请选择开始时间"
                v-model="rangeTime"
                style="width: 100%"
                class="input-with-select"
                type="daterange"
                value-format="timestamp"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                clearable
                @change="
                  time => {
                    if (Array.isArray(time)) {
                      reload({ startDt: time[0], endDt: time[1] + 86399000 })
                    } else {
                      reload({ startDt: null, endDt: null })
                    }
                  }
                "
              /> </el-form-item
          ></el-col>
          <el-col :span="10">
            <el-form-item prop="processInstanceName">
              <el-input
                placeholder="请输入标题关键字"
                v-model="params.processInstanceName"
                class="input-with-select"
                clearable
                @change="processInstanceName => reload({ processInstanceName })"
                @clear="reload"
              /> </el-form-item
          ></el-col>
          <el-col :span="6">
            <el-form-item prop="processInstanceId">
              <el-input
                placeholder="请输入编码精确查询"
                v-model="params.processInstanceId"
                class="input-with-select"
                clearable
                @change="processInstanceId => reload({ processInstanceId })"
                @clear="reload"
              /> </el-form-item
          ></el-col>
        </el-row>
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item prop="userName">
              <el-input
                :placeholder="`请输入${activeName == 'todo' ? '待审批' : '待阅'}人关键字`"
                v-model="params.userName"
                class="input-with-select"
                clearable
                @change="userName => reload({ userName })"
                @clear="reload"
              /> </el-form-item
          ></el-col>
          <el-col :span="6"
            ><el-form-item prop="processDefinitionId">
              <el-input
                placeholder="请输入流程定义编码精确查询"
                v-model="params.processDefinitionId"
                class="input-with-select"
                clearable
                @change="processDefinitionId => reload({ processDefinitionId })"
                @clear="reload"
              /> </el-form-item
          ></el-col>
          <el-col :span="6">
            <el-form-item prop="activityId" v-if="activeName == 'todo'">
              <el-input
                placeholder="请输入节点编码精确查询"
                v-model="params.activityId"
                class="input-with-select"
                clearable
                @change="activityId => reload({ activityId })"
                @clear="reload"
              />
            </el-form-item>
          </el-col>
          <el-col :span="4"
            ><div>
              <!--          <el-button size="small" plain @click="resetForm('ruleForm')"-->
              <!--            >重置</el-button-->
              <!--          >-->
              <el-button plain type="primary" @click="reload">搜索</el-button>
              <el-tooltip class="item" effect="dark" content="导出审批中单据的任务处理记录" placement="top">
                <el-button type="primary" plain @click="exportAllInfo" :loading="exportLoading">导出</el-button>
              </el-tooltip>
            </div></el-col
          >
        </el-row>
      </el-form>
      <op-table :data="data" ref="taskTable">
        <op-column type="index" width="50" align="center" label="序号" fixed="left" />
        <op-column prop="processInstanceName" label="标题" fixed="left" :min-width="400">
          <template v-slot="{ row }">
            <el-link type="primary" @click="handleDealTask(row)" title="查看详情">{{
              row.processInstanceName
            }}</el-link>
          </template>
        </op-column>
        <op-column prop="processInstanceId" width="160" label="编号" />
        <op-column prop="processDefinitionName" label="流程定义名称" width="200" :sortable="true" />
        <op-column prop="processDefinitionId" label="流程定义编码" width="180" :showTooltip="true" :sortable="true" />
        <op-column v-if="activeName == 'todo'" prop="taskName" label="当前节点名称" width="140" :sortable="true" />
        <op-column v-if="activeName == 'todo'" prop="activityId" label="当前节点编码" width="120" :sortable="true" />
        <op-column v-if="activeName == 'todo'" prop="userName" label="待审批人" width="120" :sortable="true" />
        <op-column
          v-if="activeName == 'toread'"
          prop="toReadTaskCreatorName"
          label="发起传阅人"
          width="160"
          :sortable="true"
        />
        <op-column v-if="activeName == 'toread'" prop="userName" label="待阅人" width="160" :sortable="true" />
        <op-column prop="type" label="任务类型" width="100" :sortable="true">
          <template v-slot="{ row }">
            <el-tag :type="row.type | taskStatus">
              {{ row.type | taskType }}
            </el-tag>
          </template>
        </op-column>
        <op-column prop="startTime" label="任务到达时间" width="160" :sortable="true">
          <template v-slot="{ row }">
            {{ row.createDt | formatDate }}
          </template>
        </op-column>
        <op-column width="180px" label="操作">
          <template v-slot="{ row }">
            <template v-for="auth in row.authList">
              <el-button
                :key="auth"
                style="margin: 5px"
                v-if="row.type === 'TO_DO'"
                size="mini"
                @click="executeAction(row, auth)"
                type="primary"
                plain
                >{{ auth | authName }}</el-button
              >
            </template>
          </template>
        </op-column>
      </op-table>
      <el-pagination
        style="text-align: right"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="params.pageNo"
        :page-sizes="[20, 50, 100]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      >
      </el-pagination>
    </div>
    <div v-if="activeName == 'tasktransfer'">
      <task-transfer
        ref="taskTransfer"
        :rolePlatformType="rolePlatformType"
        :tenantId="tenantId"
        :hiddenAssignee="hiddenAssignee"
        :hiddenComment="hiddenComment"
        :canAddTransfer="canAddTransfer"
      ></task-transfer>
    </div>
    <dynamic-dialog title="待办任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_TO_DO" />
    <dynamic-dialog title="传阅任务详情" componentId="FlowTaskToReadDetail" ref="dynamicDialog_TO_READ" />
    <dynamic-dialog title="会签任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COUNTERSIGN" />
    <dynamic-dialog title="沟通任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COMMUNICATING" />
    <update-next-user-dialog ref="updateNextUserDialog" @update="loadData" />
  </div>
</template>

<script>
import Task from '../../api/task'
import Uc from '../../api/uc'
import DynamicDialog from '@/components/dialog/DynamicDialog'
import Utils from '../../helper/utils'
import eventBus from '../../helper/eventBus'
import UpdateNextUserDialog from './UpdateNextUserDialog'
import TaskTransfer from './TaskTransfer'
import { downloadFile } from '@/helper/tool.js'

export default {
  name: 'flow-tasks',
  props: {
    rolePlatformType: {
      type: String,
      default: 'ASSP',
    },
    tenantId: {
      type: String,
      default: 'ASSP',
    },
    isSuspend: {
      type: Boolean,
      default: false,
    },
    canDelete: {
      type: Boolean,
      default: false,
    },
    canViewDiagram: {
      type: Boolean,
      default: false,
    },
    canStop: {
      type: Boolean,
      default: false,
    },
    simpleSearch: {
      type: Boolean,
      default: false,
    },
    hiddenAssignee: {
      // 隐藏处理人
      type: Boolean,
      default: false,
    },
    hiddenComment: {
      // 隐藏处理意见
      type: Boolean,
      default: false,
    },
    canAddTransfer: {
      // 添加移交权限
      type: Boolean,
      default: false,
    },
    // 外置处理任务方法，提供给业务系统引入时，重载READ_TASK逻辑
    handleTask: {
      type: Function | null,
      default: null,
    },
  },
  components: {
    DynamicDialog,
    UpdateNextUserDialog,
    TaskTransfer,
  },
  filters: {
    formatDate: Utils.formatDate,
    taskType(val) {
      const types = {
        TO_READ: '传阅',
        TO_DO: '待办',
        COMMUNICATION: '沟通',
        COMMUNICATING: '沟通中',
        COUNTERSIGN: '会签',
      }
      return types[val] || val
    },
    taskStatus(val) {
      const types = {
        TO_READ: 'primary',
        COMMUNICATION: 'primary',
        TO_DO: 'success',
      }
      return types[val] || val
    },
    authName(auth) {
      switch (auth) {
        case 'READ_TASK':
          return '详情'
        case 'CHANGE_HANDLER_TASK':
          return '更改执行人'
        default:
          return auth
      }
    },
  },
  data() {
    return {
      data: [],
      platformList: [],
      total: 0,
      rangeTime: null,
      exportLoading: false,
      params: {
        startDt: '',
        endDt: '',
        processInstanceName: '',
        taskId: '',
        processDefinitionId: '',
        userName: '',
        processInstanceId: '',
        activityId: '',
        pageNo: 1,
        pageSize: 20,
        orderDescs: [
          {
            col: 'createDt',
            desc: true,
          },
        ],
      },
      activeName: 'todo',
    }
  },
  methods: {
    handleTabClick() {
      this.$nextTick(() => {
        if (this.activeName != 'tasktransfer') {
          this.$refs.taskTable.handleResize()
          this.resetForm()
        }
      })
    },
    reload(params = {}) {
      this.params.pageNo = 1
      this.loadData(params)
    },
    async exportAllInfo() {
      if (!this.params.startDt || !this.params.endDt) {
        this.$message.warning('请选择申报时间')
        return
      }
      this.exportLoading = true
      const _params = { ...this.params }
      _params.rolePlatformType = this.rolePlatformType
      _params.tenantId = this.tenantId
      delete _params.pageNo
      delete _params.pageSize
      const res = await Task.exportTaskCommitInfo(_params)
      this.exportLoading = false
      // 当前时间生成yyyyMMdd格式的时间
      const date = new Date()
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      const nowDate = `${year}${month < 10 ? '0' + month : month}${day < 10 ? '0' + day : day}`
      downloadFile(res, `代办任务${nowDate}.xlsx`)
    },
    // 加载流程列表
    async loadData(params = {}) {
      params.rolePlatformType = this.rolePlatformType
      params.tenantId = this.tenantId
      const option = Object.assign(this.params, params)
      delete option.total
      const loading = this.$loading()
      let res
      if (this.activeName == 'todo') {
        res = await Task.taskPageManage(option).finally(() => loading.close())
      } else {
        res = await Task.taskPageToReadManage(option).finally(() => loading.close())
      }
      let { status, data } = res
      if (status) {
        this.data = data.records
        this.total = data.total
      }
    },
    handleDealTask(row) {
      if (this.handleTask) {
        this.handleTask(row)
      } else {
        this.dynamicDialogShow(row)
      }
    },
    dynamicDialogShow(row) {
      this.$refs[`dynamicDialog_${row.type}`].show({
        detail: row,
        hiddenAssignee: this.hiddenAssignee,
        hiddenComment: this.hiddenComment,
      })
    },
    executeAction(row, type) {
      switch (type) {
        case 'READ_TASK':
          this.handleDealTask(row)
          break
        case 'CHANGE_HANDLER_TASK':
          this.showUpdateNextUserDialog(row)
          break
      }
    },
    showUpdateNextUserDialog(row) {
      this.$refs.updateNextUserDialog.show(row)
    },
    handleSizeChange(size) {
      this.params.pageSize = size
      this.loadData()
    },
    handleCurrentChange(pageNo) {
      this.params.pageNo = pageNo
      this.loadData()
    },
    async getPlatformList() {
      const { status, data } = await Uc.getDictPowerPlatformListToUser()
      if (status) {
        this.platformList = data
      }
    },
    resetForm() {
      this.$refs.ruleForm.resetFields()
      let now = new Date()
      let nowYear = now.getFullYear()
      let nowMonth = now.getMonth()
      this.params.startDt = new Date(nowYear, nowMonth, 1).getTime()
      this.params.endDt = new Date(nowYear, nowMonth + 1, 0).getTime() + 86399000
      this.rangeTime = [this.params.startDt, this.params.endDt]
      this.$nextTick(() => {})
      this.loadData()
    },
  },
  mounted() {
    this.resetForm()
    eventBus.$on('refresh', () => {
      this.loadData()
    })
  },
}
</script>
<style lang="scss" scope>
.el-footer {
  text-align: right;
}
</style>
